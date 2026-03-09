use actix_web::{
    dev::{forward_ready, Service, ServiceRequest, ServiceResponse, Transform},
    Error,
};
use futures_util::future::LocalBoxFuture;
use std::future::{ready, Ready};
use crate::state::AppState;
use actix_web::web::Data;
use redis::AsyncCommands;
use tracing::error;

pub struct RateLimiter {
    pub limit: u32,
    pub period: u64, // in seconds
}

impl<S, B> Transform<S, ServiceRequest> for RateLimiter
where
    S: Service<ServiceRequest, Response = ServiceResponse<B>, Error = Error>,
    S::Future: 'static,
    B: 'static,
{
    type Response = ServiceResponse<B>;
    type Error = Error;
    type InitError = ();
    type Transform = RateLimitMiddleware<S>;
    type Future = Ready<Result<Self::Transform, Self::InitError>>;

    fn new_transform(&self, service: S) -> Self::Future {
        ready(Ok(RateLimitMiddleware { 
            service, 
            limit: self.limit,
            period: self.period,
        }))
    }
}

pub struct RateLimitMiddleware<S> {
    service: S,
    limit: u32,
    period: u64,
}

impl<S, B> Service<ServiceRequest> for RateLimitMiddleware<S>
where
    S: Service<ServiceRequest, Response = ServiceResponse<B>, Error = Error>,
    S::Future: 'static,
    B: 'static,
{
    type Response = ServiceResponse<B>;
    type Error = Error;
    type Future = LocalBoxFuture<'static, Result<Self::Response, Self::Error>>;

    forward_ready!(service);

    fn call(&self, req: ServiceRequest) -> Self::Future {
        let state = req.app_data::<Data<AppState>>().unwrap().clone();
        let limit = self.limit;
        let period = self.period;
        
        // Simple rate limiting based on IP for now
        let ip = req.connection_info().realip_remote_addr().unwrap_or("unknown").to_string();
        
        let fut = self.service.call(req);
        
        Box::pin(async move {
            let mut conn = state.redis.get().await.map_err(|e| {
                error!("Redis pool error: {}", e);
                actix_web::error::ErrorInternalServerError(format!("Redis pool error: {}", e))
            })?;

            let key = format!("ratelimit:{}", ip);
            let count: u32 = conn.get(&key).await.unwrap_or(0);

            if count >= limit {
                return Err(actix_web::error::ErrorTooManyRequests("Rate limit exceeded"));
            }

            let _: () = conn.set_ex(&key, count + 1, period).await.map_err(|e| {
                error!("Redis set error: {}", e);
                actix_web::error::ErrorInternalServerError("Internal server error")
            })?;

            let res = fut.await?;
            Ok(res)
        })
    }
}
