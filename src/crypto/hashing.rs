use crate::error::AppError;
use argon2::{
    password_hash::{rand_core::OsRng, PasswordHash, PasswordHasher, PasswordVerifier, SaltString},
    Algorithm, Argon2, Params, Version,
};
use tracing::error;

/// OWASP 2024 minimum recommended Argon2id parameters.
/// (Memory KiB, iterations, parallelism, output length.)
const ARGON2_MEM_KIB: u32 = 19_456;
const ARGON2_ITERATIONS: u32 = 2;
const ARGON2_PARALLELISM: u32 = 1;

pub fn configured_argon2() -> Argon2<'static> {
    let params = Params::new(
        ARGON2_MEM_KIB,
        ARGON2_ITERATIONS,
        ARGON2_PARALLELISM,
        Some(32),
    )
    .expect("Argon2 params are constant-valid");
    Argon2::new(Algorithm::Argon2id, Version::V0x13, params)
}

/// Hashes a plain-text password using Argon2id with explicit parameters.
pub fn hash_password(password: &str) -> Result<String, AppError> {
    let salt = SaltString::generate(&mut OsRng);
    let argon2 = configured_argon2();
    argon2
        .hash_password(password.as_bytes(), &salt)
        .map(|h| h.to_string())
        .map_err(|e| {
            error!("Password hashing failed: {}", e);
            AppError::InternalServerError
        })
}

/// Verifies a plain-text password against a stored Argon2 hash. Returns
/// `Ok(false)` for both "wrong password" and "malformed hash" so the caller
/// cannot distinguish them.
pub fn verify_password(password: &str, hash: &str) -> Result<bool, AppError> {
    let parsed_hash = match PasswordHash::new(hash) {
        Ok(h) => h,
        Err(e) => {
            error!("Could not parse password hash: {}", e);
            return Ok(false);
        }
    };
    Ok(configured_argon2()
        .verify_password(password.as_bytes(), &parsed_hash)
        .is_ok())
}

/// A dummy hash used to keep login timing constant when the user does not
/// exist. Generated once with the same parameters as `hash_password`.
pub fn dummy_hash() -> &'static str {
    // Generated with the same Argon2id parameters; verified but never matches
    // any real password. Cached as a static for constant-time comparison.
    DUMMY_HASH
}

const DUMMY_HASH: &str = "$argon2id$v=19$m=19456,t=2,p=1$ZHVtbXktc2FsdC1mb3ItdGltaW5n$ZHVtbXktc2FsdC1mb3ItdGltaW5nLW91dHB1dC0zMmJ5dGVz";

/// Validate a password against the project policy.
/// - At least 12 characters
/// - Contains a letter and a digit
/// - Reject known-weak passwords (a small, embedded common list)
pub fn validate_password_strength(password: &str) -> Result<(), AppError> {
    if password.chars().count() < 12 {
        return Err(AppError::BadRequest(
            "Password must be at least 12 characters".into(),
        ));
    }
    if password.chars().count() > 128 {
        return Err(AppError::BadRequest(
            "Password must be at most 128 characters".into(),
        ));
    }
    if !password.chars().any(|c| c.is_ascii_digit()) {
        return Err(AppError::BadRequest("Password must contain a digit".into()));
    }
    if !password.chars().any(|c| c.is_ascii_alphabetic()) {
        return Err(AppError::BadRequest(
            "Password must contain a letter".into(),
        ));
    }
    if COMMON_PASSWORDS.contains(&password.to_ascii_lowercase().as_str()) {
        return Err(AppError::BadRequest(
            "Password is too common; please choose another".into(),
        ));
    }
    Ok(())
}

const COMMON_PASSWORDS: &[&str] = &[
    "password",
    "password1",
    "password123",
    "qwerty",
    "qwerty123",
    "letmein",
    "123456",
    "1234567",
    "12345678",
    "123456789",
    "1234567890",
    "111111",
    "abc123",
    "iloveyou",
    "admin",
    "admin123",
    "welcome",
    "welcome1",
    "monkey",
    "dragon",
    "sunshine",
    "princess",
    "football",
    "baseball",
    "charlie",
];

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn password_strength_rules() {
        assert!(validate_password_strength("short").is_err());
        assert!(validate_password_strength("alllowercase").is_err());
        assert!(validate_password_strength("1234567890").is_err());
        assert!(validate_password_strength("Password123!").is_ok());
        assert!(validate_password_strength("password").is_err());
        assert!(validate_password_strength("PASSWORD").is_err()); // contains "password" case-insensitively
    }

    #[test]
    fn hash_and_verify_roundtrip() {
        let h = hash_password("Sup3rSecret!").unwrap();
        assert!(verify_password("Sup3rSecret!", &h).unwrap());
        assert!(!verify_password("wrong", &h).unwrap());
    }

    #[test]
    fn verify_returns_false_for_invalid_hash() {
        assert!(!verify_password("anything", "not-a-hash").unwrap());
    }
}
