use crate::auth::jwt::Claims;
use crate::error::AppError;
use actix_web::dev::Payload;
use actix_web::{FromRequest, HttpMessage, HttpRequest};
use futures_util::future::{ready, Ready};

/// Extract the authenticated user's claims, returning 401 if missing.
impl FromRequest for AuthUser {
    type Error = actix_web::Error;
    type Future = Ready<Result<Self, Self::Error>>;

    fn from_request(req: &HttpRequest, _: &mut Payload) -> Self::Future {
        let claims = req.extensions().get::<Claims>().cloned();
        ready(match claims {
            Some(c) => Ok(AuthUser { claims: c }),
            None => Err(AppError::Unauthorized("Authentication required".into()).into()),
        })
    }
}

#[derive(Debug, Clone)]
pub struct AuthUser {
    pub claims: Claims,
}

impl AuthUser {
    pub fn require_role(&self, role: &str) -> Result<(), AppError> {
        if self.claims.role == role {
            Ok(())
        } else {
            Err(AppError::Forbidden("Insufficient role".into()))
        }
    }

    pub fn is_admin(&self) -> bool {
        self.claims.role == "Admin"
    }
}
