use crate::auth::jwt::{verify_token, Claims};
use crate::state::AppState;
use actix_web::body::EitherBody;
use actix_web::dev::{forward_ready, Service, ServiceRequest, ServiceResponse, Transform};
use actix_web::http::header;
use actix_web::http::StatusCode;
use actix_web::web::Data;
use actix_web::{Error, HttpMessage, HttpResponse, ResponseError};
use futures_util::future::LocalBoxFuture;
use std::future::{ready, Ready};

pub struct JwtAuth;

#[derive(Debug)]
pub struct JwtAuthError(pub &'static str);

impl std::fmt::Display for JwtAuthError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        f.write_str(self.0)
    }
}

impl ResponseError for JwtAuthError {
    fn status_code(&self) -> StatusCode {
        StatusCode::UNAUTHORIZED
    }

    fn error_response(&self) -> HttpResponse {
        HttpResponse::Unauthorized()
            .insert_header((header::WWW_AUTHENTICATE, "Bearer"))
            .json(serde_json::json!({
                "error": "unauthorized",
                "message": self.0,
            }))
    }
}

impl<S, B> Transform<S, ServiceRequest> for JwtAuth
where
    S: Service<ServiceRequest, Response = ServiceResponse<B>, Error = Error>,
    S::Future: 'static,
    B: 'static,
{
    type Response = ServiceResponse<EitherBody<B>>;
    type Error = Error;
    type InitError = ();
    type Transform = JwtAuthMiddleware<S>;
    type Future = Ready<Result<Self::Transform, Self::InitError>>;

    fn new_transform(&self, service: S) -> Self::Future {
        ready(Ok(JwtAuthMiddleware { service }))
    }
}

pub struct JwtAuthMiddleware<S> {
    service: S,
}

impl<S, B> Service<ServiceRequest> for JwtAuthMiddleware<S>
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

        let auth_str = req
            .headers()
            .get("Authorization")
            .and_then(|h| h.to_str().ok())
            .map(|s| s.to_string());

        // Verify the token synchronously, before consuming `req` into the
        // service call.
        let mut req = req;
        let mut pre_error: Option<&'static str> = None;
        match auth_str.as_deref() {
            None => pre_error = Some("Missing authorization header"),
            Some(s) if !s.starts_with("Bearer ") => {
                pre_error = Some("Invalid authorization scheme")
            }
            Some(s) => {
                let token = &s[7..];
                match state.as_ref() {
                    Some(state) => match verify_token(token, &state.config) {
                        Ok(claims) => {
                            req.extensions_mut().insert::<Claims>(claims);
                        }
                        Err(_) => pre_error = Some("Invalid or expired token"),
                    },
                    None => {
                        return Box::pin(async move {
                            Err(actix_web::error::ErrorInternalServerError(
                                "AppState missing for JwtAuth",
                            ))
                        });
                    }
                }
            }
        }

        let fut = self.service.call(req);
        let _ = state;

        Box::pin(async move {
            if let Some(msg) = pre_error {
                drop(fut);
                return Err(actix_web::Error::from(JwtAuthError(msg)));
            }
            let res = fut.await?;
            Ok(res.map_into_left_body())
        })
    }
}
