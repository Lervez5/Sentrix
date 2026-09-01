use crate::error::AppError;
use base64::{engine::general_purpose, Engine as _};
use ring::aead::{
    Aad, BoundKey, Nonce, NonceSequence, OpeningKey, SealingKey, UnboundKey, AES_256_GCM, NONCE_LEN,
};
use ring::rand::{SecureRandom, SystemRandom};

/// A simple nonce sequence for AES-GCM.
struct SimpleNonceSequence {
    nonce: [u8; NONCE_LEN],
}

impl NonceSequence for SimpleNonceSequence {
    fn advance(&mut self) -> Result<Nonce, ring::error::Unspecified> {
        Ok(Nonce::assume_unique_for_key(self.nonce))
    }
}

/// Encrypts data using AES-256-GCM.
///
/// Returns a tuple of (base64_ciphertext, base64_nonce).
pub fn encrypt(data: &[u8], key_bytes: &[u8; 32]) -> Result<(String, String), AppError> {
    let rand = SystemRandom::new();
    let mut nonce_bytes = [0u8; NONCE_LEN];
    rand.fill(&mut nonce_bytes)
        .map_err(|_| AppError::EncryptionError("Failed to generate nonce".into()))?;

    let unbound_key = UnboundKey::new(&AES_256_GCM, key_bytes)
        .map_err(|_| AppError::EncryptionError("Failed to create unbound key".into()))?;

    let mut sealing_key = SealingKey::new(unbound_key, SimpleNonceSequence { nonce: nonce_bytes });

    let mut in_out = data.to_vec();
    sealing_key
        .seal_in_place_append_tag(Aad::empty(), &mut in_out)
        .map_err(|_| AppError::EncryptionError("Encryption failed".into()))?;

    // The tag is appended to in_out during seal_in_place_append_tag
    Ok((
        general_purpose::STANDARD.encode(&in_out),
        general_purpose::STANDARD.encode(&nonce_bytes),
    ))
}

/// Decrypts data using AES-256-GCM.
pub fn decrypt(
    ciphertext_b64: &str,
    nonce_b64: &str,
    key_bytes: &[u8; 32],
) -> Result<Vec<u8>, AppError> {
    let ciphertext = general_purpose::STANDARD
        .decode(ciphertext_b64)
        .map_err(|_| AppError::EncryptionError("Invalid base64 ciphertext".into()))?;
    let nonce_raw = general_purpose::STANDARD
        .decode(nonce_b64)
        .map_err(|_| AppError::EncryptionError("Invalid base64 nonce".into()))?;

    let mut nonce_bytes = [0u8; NONCE_LEN];
    if nonce_raw.len() != NONCE_LEN {
        return Err(AppError::EncryptionError("Invalid nonce length".into()));
    }
    nonce_bytes.copy_from_slice(&nonce_raw);

    let unbound_key = UnboundKey::new(&AES_256_GCM, key_bytes)
        .map_err(|_| AppError::EncryptionError("Failed to create unbound key".into()))?;

    let mut opening_key = OpeningKey::new(unbound_key, SimpleNonceSequence { nonce: nonce_bytes });

    let mut in_out = ciphertext;
    let decrypted_data = opening_key
        .open_in_place(Aad::empty(), &mut in_out)
        .map_err(|_| AppError::EncryptionError("Decryption failed".into()))?;

    Ok(decrypted_data.to_vec())
}
