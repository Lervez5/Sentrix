use crate::error::AppError;
use chrono::{Duration, Utc};
use jsonwebtoken::{decode, encode, Algorithm, DecodingKey, EncodingKey, Header, Validation};
use serde::{Deserialize, Serialize};
use std::time::Duration as StdDuration;
use uuid::Uuid;

use crate::config::Config;

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Claims {
    pub sub: Uuid,
    pub role: String,
    pub iss: String,
    pub aud: String,
    pub exp: usize,
    pub iat: usize,
    pub jti: Uuid,
}

pub struct TokenPair {
    pub access_token: String,
    pub access_expires_in: StdDuration,
    pub jti: Uuid,
}

pub fn create_access_token(
    user_id: Uuid,
    role: &str,
    config: &Config,
) -> Result<TokenPair, AppError> {
    let now = Utc::now();
    let jti = Uuid::new_v4();
    let exp =
        now + chrono::Duration::from_std(config.jwt_expires_in).unwrap_or(Duration::minutes(15));
    let claims = Claims {
        sub: user_id,
        role: role.to_string(),
        iss: config.iss.clone(),
        aud: config.aud.clone(),
        exp: exp.timestamp() as usize,
        iat: now.timestamp() as usize,
        jti,
    };

    let header = Header::new(Algorithm::HS256);
    let token = encode(
        &header,
        &claims,
        &EncodingKey::from_secret(config.jwt_secret.as_bytes()),
    )
    .map_err(|_| AppError::InternalServerError)?;

    Ok(TokenPair {
        access_token: token,
        access_expires_in: config.jwt_expires_in,
        jti,
    })
}

pub fn verify_token(token: &str, config: &Config) -> Result<Claims, AppError> {
    let mut validation = Validation::new(Algorithm::HS256);
    validation.set_audience(&[&config.aud]);
    validation.set_issuer(&[&config.iss]);
    validation.validate_exp = true;
    validation.leeway = 5;

    decode::<Claims>(
        token,
        &DecodingKey::from_secret(config.jwt_secret.as_bytes()),
        &validation,
    )
    .map(|data| data.claims)
    .map_err(|e| {
        tracing::debug!("Token validation failed: {}", e);
        AppError::Unauthorized("Invalid or expired token".into())
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::config::{Config, EnvKind, MailerConfig};
    use std::time::Duration;

    fn test_config() -> Config {
        Config {
            server_host: "127.0.0.1".into(),
            server_port: 0,
            database_url: "".into(),
            redis_url: "".into(),
            jwt_secret: "test-secret-must-be-at-least-32-bytes-long-aaaa".into(),
            jwt_expires_in: Duration::from_secs(60),
            refresh_expires_in: Duration::from_secs(3600),
            master_key: "0".repeat(32),
            cors_allowed_origins: vec![],
            env_kind: EnvKind::Development,
            web_app_url: "http://127.0.0.1:3000".into(),
            mailer: MailerConfig {
                from: "noreply@sentrix.local".into(),
                capture_locally: true,
            },
            bootstrap_admin_email: None,
            bootstrap_admin_password: None,
            iss: "sentrix-api".into(),
            aud: "sentrix-web".into(),
        }
    }

    #[test]
    fn create_and_verify_roundtrip() {
        let cfg = test_config();
        let user = Uuid::new_v4();
        let pair = create_access_token(user, "User", &cfg).unwrap();
        let claims = verify_token(&pair.access_token, &cfg).unwrap();
        assert_eq!(claims.sub, user);
        assert_eq!(claims.role, "User");
        assert_eq!(claims.iss, "sentrix-api");
        assert_eq!(claims.aud, "sentrix-web");
    }

    #[test]
    fn rejects_wrong_audience() {
        let mut cfg = test_config();
        let pair = create_access_token(Uuid::new_v4(), "User", &cfg).unwrap();
        cfg.aud = "some-other-aud".into();
        assert!(verify_token(&pair.access_token, &cfg).is_err());
    }

    #[test]
    fn rejects_wrong_secret() {
        let mut cfg = test_config();
        let pair = create_access_token(Uuid::new_v4(), "User", &cfg).unwrap();
        cfg.jwt_secret = "a-different-secret-also-32-bytes-or-more-aaa".into();
        assert!(verify_token(&pair.access_token, &cfg).is_err());
    }
}
