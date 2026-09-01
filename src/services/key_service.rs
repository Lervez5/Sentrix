use crate::crypto::encryption::{decrypt, encrypt};
use crate::error::AppError;
use crate::models::key::{
    ActiveModel as KeyActiveModel, Column as KeyColumn, Entity as Key, Model as KeyModel,
};
use chrono::Utc;
use sea_orm::{ActiveModelTrait, ColumnTrait, DatabaseConnection, EntityTrait, QueryFilter, Set};
use tracing::info;
use uuid::Uuid;

pub struct KeyService;

impl KeyService {
    fn get_key_bytes(master_key: &str) -> Result<[u8; 32], AppError> {
        let bytes = master_key.as_bytes();
        if bytes.len() < 32 {
            return Err(AppError::EncryptionError(
                "Master key must be at least 32 characters".into(),
            ));
        }
        let mut key_bytes = [0u8; 32];
        key_bytes.copy_from_slice(&bytes[..32]);
        Ok(key_bytes)
    }

    pub async fn store_key(
        db: &DatabaseConnection,
        user_id: Uuid,
        project_id: Uuid,
        name: String,
        value: String,
        master_key: &str,
        environment_id: Option<Uuid>,
    ) -> Result<KeyModel, AppError> {
        let key_bytes = Self::get_key_bytes(master_key)?;
        let (encrypted_value, nonce) = encrypt(value.as_bytes(), &key_bytes)?;

        let key = KeyActiveModel {
            id: Set(Uuid::new_v4()),
            user_id: Set(user_id),
            project_id: Set(Some(project_id)),
            environment_id: Set(environment_id),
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
        project_id: Uuid,
        environment_id: Option<Uuid>,
    ) -> Result<Vec<KeyModel>, AppError> {
        let mut query = Key::find()
            .filter(KeyColumn::UserId.eq(user_id))
            .filter(KeyColumn::ProjectId.eq(project_id));

        if let Some(env_id) = environment_id {
            query = query.filter(KeyColumn::EnvironmentId.eq(env_id));
        }

        query.all(db).await.map_err(AppError::from)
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
            return Err(AppError::Forbidden(
                "You do not have access to this key".into(),
            ));
        }

        let key_bytes = Self::get_key_bytes(master_key)?;
        let decrypted_bytes = decrypt(&key.encrypted_value, &key.nonce, &key_bytes)?;

        String::from_utf8(decrypted_bytes).map_err(|_| {
            AppError::EncryptionError("Failed to decode decrypted data as UTF-8".into())
        })
    }

    pub async fn get_decrypted_keys(
        db: &DatabaseConnection,
        user_id: Uuid,
        project_id: Uuid,
        master_key: &str,
        environment_id: Option<Uuid>,
    ) -> Result<Vec<DecryptedKey>, AppError> {
        let keys = Self::get_keys(db, user_id, project_id, environment_id).await?;
        let key_bytes = Self::get_key_bytes(master_key)?;

        let mut decrypted_keys = Vec::new();
        for key in keys {
            let decrypted_bytes = decrypt(&key.encrypted_value, &key.nonce, &key_bytes)?;
            let value = String::from_utf8(decrypted_bytes)
                .map_err(|_| AppError::EncryptionError("Failed to decode decrypted data".into()))?;

            decrypted_keys.push(DecryptedKey {
                id: key.id,
                name: key.name,
                value: value,
                environment_id: key.environment_id,
            });
        }

        Ok(decrypted_keys)
    }

    pub async fn delete_key(
        db: &DatabaseConnection,
        key_id: Uuid,
        user_id: Uuid,
    ) -> Result<u64, AppError> {
        let result = Key::delete_by_id(key_id)
            .filter(KeyColumn::UserId.eq(user_id))
            .exec(db)
            .await?;

        if result.rows_affected == 0 {
            return Err(AppError::NotFound("Key not found or unauthorized".into()));
        }

        info!("Deleted key {} for user {}", key_id, user_id);
        Ok(result.rows_affected)
    }

    pub async fn update_key(
        db: &DatabaseConnection,
        key_id: Uuid,
        user_id: Uuid,
        name: Option<String>,
        value: Option<String>,
        environment_id: Option<Option<Uuid>>,
        master_key: &str,
    ) -> Result<KeyModel, AppError> {
        let key_model = Key::find_by_id(key_id)
            .filter(KeyColumn::UserId.eq(user_id))
            .one(db)
            .await?
            .ok_or_else(|| AppError::NotFound("Key not found".into()))?;

        let mut active_model: KeyActiveModel = key_model.into();

        if let Some(n) = name {
            active_model.name = Set(n);
        }

        if let Some(v) = value {
            let key_bytes = Self::get_key_bytes(master_key)?;
            let (encrypted_value, nonce) = encrypt(v.as_bytes(), &key_bytes)?;
            active_model.encrypted_value = Set(encrypted_value);
            active_model.nonce = Set(nonce);
        }

        if let Some(env_opt) = environment_id {
            active_model.environment_id = Set(env_opt);
        }

        active_model.updated_at = Set(Utc::now().into());
        let result = active_model.update(db).await?;

        info!("Updated key {} for user {}", key_id, user_id);
        Ok(result)
    }
}

use serde::Serialize;

#[derive(Serialize)]
pub struct DecryptedKey {
    pub id: Uuid,
    pub name: String,
    pub value: String,
    pub environment_id: Option<Uuid>,
}
