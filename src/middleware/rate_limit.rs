use crate::state::AppState;
use actix_web::body::EitherBody;
use actix_web::dev::{forward_ready, Service, ServiceRequest, ServiceResponse, Transform};
use actix_web::http::header;
use actix_web::http::StatusCode;
use actix_web::web::Data;
use actix_web::{Error, HttpResponse, ResponseError};
use futures_util::future::LocalBoxFuture;
use std::future::{ready, Ready};
use tracing::warn;

#[derive(Clone, Debug)]
pub struct RateLimitPolicy {
    pub name: &'static str,
    pub limit: u32,
    pub period_secs: u64,
}

impl RateLimitPolicy {
    pub const fn new(name: &'static str, limit: u32, period_secs: u64) -> Self {
        Self {
            name,
            limit,
            period_secs,
        }
    }
    /// Build a policy that reads its limit/period from environment variables.
    /// Falls back to the provided defaults. Used so tests can raise the limit
    /// without changing the source.
    pub fn from_env(name: &'static str, default_limit: u32, default_period: u64) -> Self {
        let limit = std::env::var(format!("RATE_LIMIT_{}_LIMIT", name.to_uppercase()))
            .ok()
            .and_then(|s| s.parse::<u32>().ok())
            .unwrap_or(default_limit);
        let period = std::env::var(format!("RATE_LIMIT_{}_PERIOD", name.to_uppercase()))
            .ok()
            .and_then(|s| s.parse::<u64>().ok())
            .unwrap_or(default_period);
        Self {
            name,
            limit,
            period_secs: period,
        }
    }
}

pub struct RateLimiter {
    pub policy: RateLimitPolicy,
    pub key_kind: KeyKind,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum KeyKind {
    Ip,
    IpAndRoute,
}

#[derive(Debug)]
pub struct TooManyRequestsError {
    pub retry_after: u64,
    pub limit: u32,
}

impl std::fmt::Display for TooManyRequestsError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        write!(f, "rate_limited")
    }
}

impl ResponseError for TooManyRequestsError {
    fn status_code(&self) -> StatusCode {
        StatusCode::TOO_MANY_REQUESTS
    }

    fn error_response(&self) -> HttpResponse {
        HttpResponse::TooManyRequests()
            .insert_header((header::RETRY_AFTER, self.retry_after.to_string()))
            .insert_header(("X-RateLimit-Limit", self.limit.to_string()))
            .insert_header(("X-RateLimit-Remaining", "0"))
            .insert_header(("X-RateLimit-Reset", self.retry_after.to_string()))
            .json(serde_json::json!({
                "error": "rate_limited",
                "message": "Too many requests. Please try again later.",
            }))
    }
}

impl<S, B> Transform<S, ServiceRequest> for RateLimiter
where
    S: Service<ServiceRequest, Response = ServiceResponse<B>, Error = Error>,
    S::Future: 'static,
    B: 'static,
{
    type Response = ServiceResponse<EitherBody<B>>;
    type Error = Error;
    type InitError = ();
    type Transform = RateLimitMiddleware<S>;
    type Future = Ready<Result<Self::Transform, Self::InitError>>;

    fn new_transform(&self, service: S) -> Self::Future {
        ready(Ok(RateLimitMiddleware {
            service,
            policy: self.policy.clone(),
            key_kind: self.key_kind,
        }))
    }
}

pub struct RateLimitMiddleware<S> {
    service: S,
    policy: RateLimitPolicy,
    key_kind: KeyKind,
}

const RATE_LIMIT_LUA: &str = r#"
local current = redis.call('INCR', KEYS[1])
local ttl
if current == 1 then
  redis.call('EXPIRE', KEYS[1], ARGV[1])
  ttl = tonumber(ARGV[1])
else
  ttl = redis.call('TTL', KEYS[1])
  if ttl < 0 then
    redis.call('EXPIRE', KEYS[1], ARGV[1])
    ttl = tonumber(ARGV[1])
  end
end
return {current, ttl}
"#;

fn extract_ip(req: &ServiceRequest) -> String {
    req.connection_info()
        .realip_remote_addr()
        .unwrap_or("unknown")
        .to_string()
}

impl<S, B> Service<ServiceRequest> for RateLimitMiddleware<S>
where
    S: Service<ServiceRequest, Response = ServiceResponse<B>, Error = Error>,
    S::Future: 'static,
    B: 'static,
{
    type Response = ServiceResponse<EitherBody<B>>;
    type Error = Error;
    type Future = LocalBoxFuture<'static, Result<Self::Response, Self::Error>>;

    forward_ready!(service);

    fn call(&self, req: ServiceRequest) -> Self::Future {
        let state = req.app_data::<Data<AppState>>().cloned();
        let policy = self.policy.clone();
        let key_kind = self.key_kind;
        let route_path = req
            .match_pattern()
            .unwrap_or_else(|| req.path().to_string());
        let ip = extract_ip(&req);

        let fut = self.service.call(req);

        Box::pin(async move {
            let state = match state {
                Some(s) => s,
                None => {
                    return Err(actix_web::error::ErrorInternalServerError(
                        "rate limiter missing AppState",
                    ));
                }
            };

            let key = match key_kind {
                KeyKind::Ip => format!("rl:{}:ip:{}", policy.name, ip),
                KeyKind::IpAndRoute => format!("rl:{}:ip:{}:{}", policy.name, ip, route_path),
            };

            let mut conn = match state.redis.get().await {
                Ok(c) => c,
                Err(e) => {
                    warn!(error = %e, "rate limiter: redis pool error");
                    return Err(actix_web::error::ErrorInternalServerError(
                        "rate limiter unavailable",
                    ));
                }
            };

            let script = redis::Script::new(RATE_LIMIT_LUA);
            let result: Result<(i64, i64), redis::RedisError> = script
                .key(&key)
                .arg(policy.period_secs as i64)
                .invoke_async(&mut *conn)
                .await;

            let (count, ttl) = match result {
                Ok((c, t)) => (c as u32, t.max(1) as u64),
                Err(e) => {
                    warn!(error = %e, "rate limiter: script failed");
                    return Err(actix_web::error::ErrorInternalServerError(
                        "rate limiter unavailable",
                    ));
                }
            };

            if count > policy.limit {
                // Drop the inner future; convert the rate-limit into an
                // actix Error. Actix will then build a ServiceResponse
                // automatically using the rejected request.
                drop(fut);
                return Err(actix_web::Error::from(TooManyRequestsError {
                    retry_after: ttl,
                    limit: policy.limit,
                }));
            }

            let res = fut.await?;
            Ok(res.map_into_left_body())
        })
    }
}
