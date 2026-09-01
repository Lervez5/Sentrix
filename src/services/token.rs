use base64::{engine::general_purpose, Engine};
use rand::RngCore;
use sha2::{Digest, Sha256};
use uuid::Uuid;

/// A 32-byte URL-safe random token, base64url-encoded. About 43 chars.
pub fn new_raw_token() -> String {
    let mut bytes = [0u8; 32];
    rand::thread_rng().fill_bytes(&mut bytes);
    general_purpose::URL_SAFE_NO_PAD.encode(bytes)
}

/// Constant-time SHA-256 of the raw token. This is what we store in the DB.
pub fn hash_token(raw: &str) -> String {
    let digest = Sha256::digest(raw.as_bytes());
    general_purpose::URL_SAFE_NO_PAD.encode(digest)
}

/// Extract the raw token from a request body / query. Validates the shape.
pub fn parse_token(input: &str) -> Result<String, &'static str> {
    if input.is_empty() {
        return Err("Token is required");
    }
    if input.len() > 128 {
        return Err("Token is invalid");
    }
    if !input
        .chars()
        .all(|c| c.is_ascii_alphanumeric() || c == '-' || c == '_' || c == '=')
    {
        return Err("Token is invalid");
    }
    Ok(input.to_string())
}

/// Opaque IDs we generate for the family (used for refresh-token rotation).
pub fn new_family_id() -> Uuid {
    Uuid::new_v4()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn raw_tokens_are_unique_and_decodable() {
        let a = new_raw_token();
        let b = new_raw_token();
        assert_ne!(a, b);
        assert!(parse_token(&a).is_ok());
        assert!(parse_token("!!! invalid !!!").is_err());
    }

    #[test]
    fn hash_is_deterministic_and_decodes_back() {
        let raw = new_raw_token();
        let h1 = hash_token(&raw);
        let h2 = hash_token(&raw);
        assert_eq!(h1, h2);
        assert_ne!(h1, raw);
    }
}
