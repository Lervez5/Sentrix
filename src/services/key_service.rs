use sea_orm::{DatabaseConnection, EntityTrait, QueryFilter, ColumnTrait, ActiveModelTrait, Set};
use uuid::Uuid;
use chrono::Utc;
use crate::models::key::{Entity as Key, Model as KeyModel, ActiveModel as KeyActiveModel, Column as KeyColumn};
use crate::crypto::encryption::{encrypt, decrypt};
use crate::error::AppError;
use tracing::info;

pub struct KeyService;

impl KeyService {
    fn get_key_bytes(master_key: &str) -> Result<[u8; 32], AppError> {
        let bytes = master_key.as_bytes();
        if bytes.len() < 32 {
            return Err(AppError::EncryptionError("Master key must be at least 32 characters".into()));
        }
        let mut key_bytes = [0u8; 32];
        key_bytes.copy_from_slice(&bytes[..32]);
        Ok(key_bytes)
    }

    pub async fn store_key(
        db: &DatabaseConnection,
        user_id: Uuid,
        name: String,
        value: String,
        master_key: &str,
    ) -> Result<KeyModel, AppError> {
        let key_bytes = Self::get_key_bytes(master_key)?;
        let (encrypted_value, nonce) = encrypt(value.as_bytes(), &key_bytes)?;

        let key = KeyActiveModel {
            id: Set(Uuid::new_v4()),
            user_id: Set(user_id),
            name: Set(name),
            encrypted_value: Set(encrypted_value),
            nonce: Set(nonce),
            created_at: Set(Utc::now().into()),
            updated_at: Set(Utc::now().into()),
        };

        let result = key.insert(db).await?;
        info!("Stored new secure key for user: {}", user_id);
        Ok(result)
    }

    pub async fn get_keys(
        db: &DatabaseConnection,
        user_id: Uuid,
    ) -> Result<Vec<KeyModel>, AppError> {
        Key::find()
            .filter(KeyColumn::UserId.eq(user_id))
            .all(db)
            .await
            .map_err(AppError::from)
    }

    pub async fn get_decrypted_key(
        db: &DatabaseConnection,
        key_id: Uuid,
        user_id: Uuid,
        master_key: &str,
    ) -> Result<String, AppError> {
        let key = Key::find_by_id(key_id)
            .one(db)
            .await?
            .ok_or_else(|| AppError::NotFound("Key not found".into()))?;

        if key.user_id != user_id {
            return Err(AppError::Forbidden("You do not have access to this key".into()));
        }

        let key_bytes = Self::get_key_bytes(master_key)?;
        let decrypted_bytes = decrypt(&key.encrypted_value, &key.nonce, &key_bytes)?;
        
        String::from_utf8(decrypted_bytes)
            .map_err(|_| AppError::EncryptionError("Failed to decode decrypted data as UTF-8".into()))
    }
}
