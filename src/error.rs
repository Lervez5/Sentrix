use actix_web::{HttpResponse, ResponseError};
use serde_json::json;
use thiserror::Error;

#[derive(Error, Debug)]
pub enum AppError {
    #[error("Internal Server Error")]
    InternalServerError,

    #[error("Bad Request: {0}")]
    BadRequest(String),

    #[error("Unauthorized: {0}")]
    Unauthorized(String),

    #[error("Forbidden: {0}")]
    Forbidden(String),

    #[error("Not Found: {0}")]
    NotFound(String),

    #[error("Database Error")]
    DatabaseError(#[from] sea_orm::DbErr),
    
    #[error("Redis Pool Error")]
    RedisPoolError(String),

    #[error("Redis Error")]
    RedisError(#[from] redis::RedisError),
    
    #[error("Encryption Error")]
    EncryptionError(String),
}

impl ResponseError for AppError {
    fn error_response(&self) -> HttpResponse {
        tracing::error!("API Error occurred: {}", self.to_string());
        if let AppError::DatabaseError(db_err) = self {
            tracing::error!("Detailed Database Error: {:?}", db_err);
        }

        let status = match self {
            AppError::InternalServerError => actix_web::http::StatusCode::INTERNAL_SERVER_ERROR,
            AppError::DatabaseError(_) => actix_web::http::StatusCode::INTERNAL_SERVER_ERROR,
            AppError::RedisPoolError(_) => actix_web::http::StatusCode::INTERNAL_SERVER_ERROR,
            AppError::RedisError(_) => actix_web::http::StatusCode::INTERNAL_SERVER_ERROR,
            AppError::EncryptionError(_) => actix_web::http::StatusCode::INTERNAL_SERVER_ERROR,
            AppError::BadRequest(_) => actix_web::http::StatusCode::BAD_REQUEST,
            AppError::Unauthorized(_) => actix_web::http::StatusCode::UNAUTHORIZED,
            AppError::Forbidden(_) => actix_web::http::StatusCode::FORBIDDEN,
            AppError::NotFound(_) => actix_web::http::StatusCode::NOT_FOUND,
        };

        HttpResponse::build(status).json(json!({
            "error": self.to_string()
        }))
    }
}
