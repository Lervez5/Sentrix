use jsonwebtoken::{decode, encode, DecodingKey, EncodingKey, Header, Validation};
use serde::{Deserialize, Serialize};
use uuid::Uuid;
use chrono::{Utc, Duration};
use crate::error::AppError;
use tracing::error;

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Claims {
    pub sub: Uuid,      // User ID
    pub role: String,    // User Role
    pub exp: usize,     // Expiration time (UNIX timestamp)
    pub iat: usize,     // Issued at time (UNIX timestamp)
}

pub fn create_token(user_id: Uuid, role: &str, secret: &str, expires_in_str: &str) -> Result<String, AppError> {
    let now = Utc::now();
    
    // Simple duration parsing for now (e.g., "60m", "24h")
    let duration = if expires_in_str.ends_with('m') {
        let mins = expires_in_str.trim_end_matches('m').parse::<i64>().unwrap_or(60);
        Duration::minutes(mins)
    } else if expires_in_str.ends_with('h') {
        let hours = expires_in_str.trim_end_matches('h').parse::<i64>().unwrap_or(24);
        Duration::hours(hours)
    } else {
        Duration::hours(1)
    };

    let exp = (now + duration).timestamp() as usize;
    let iat = now.timestamp() as usize;

    let claims = Claims {
        sub: user_id,
        role: role.to_string(),
        exp,
        iat,
    };

    encode(
        &Header::default(),
        &claims,
        &EncodingKey::from_secret(secret.as_ref()),
    )
    .map_err(|e| {
        error!("Token encoding failed: {}", e);
        AppError::InternalServerError
    })
}

pub fn verify_token(token: &str, secret: &str) -> Result<Claims, AppError> {
    decode::<Claims>(
        token,
        &DecodingKey::from_secret(secret.as_ref()),
        &Validation::default(),
    )
    .map(|data| data.claims)
    .map_err(|e| {
        error!("Token validation failed: {}", e);
        AppError::Unauthorized("Invalid or expired token".into())
    })
}
