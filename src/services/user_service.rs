use sea_orm::{DatabaseConnection, EntityTrait, QueryFilter, ColumnTrait, ActiveModelTrait, Set};
use uuid::Uuid;
use chrono::Utc;
use crate::models::user::{Entity as User, Model as UserModel, ActiveModel as UserActiveModel, Column as UserColumn};
use crate::crypto::hashing::{hash_password, verify_password};
use crate::auth::jwt::create_token;
use crate::error::AppError;
use crate::config::Config;
use tracing::info;

pub struct UserService;

impl UserService {
    pub async fn register(
        db: &DatabaseConnection,
        username: String,
        email: String,
        password: String,
    ) -> Result<UserModel, AppError> {
        // Check if user already exists
        let existing_user = User::find()
            .filter(UserColumn::Username.eq(username.clone()))
            .one(db)
            .await?;
        
        if existing_user.is_some() {
            return Err(AppError::BadRequest("Username already taken".into()));
        }

        let password_hash = hash_password(&password)?;

        let user = UserActiveModel {
            id: Set(Uuid::new_v4()),
            username: Set(username),
            email: Set(email),
            password_hash: Set(password_hash),
            role: Set("User".to_string()),
            created_at: Set(Utc::now().into()),
            updated_at: Set(Utc::now().into()),
        };

        let result = user.insert(db).await?;
        info!("Registered new user: {}", result.username);
        Ok(result)
    }

    pub async fn login(
        db: &DatabaseConnection,
        config: &Config,
        username: String,
        password: String,
    ) -> Result<String, AppError> {
        let user = User::find()
            .filter(UserColumn::Username.eq(username))
            .one(db)
            .await?
            .ok_or_else(|| AppError::Unauthorized("Invalid credentials".into()))?;

        if !verify_password(&password, &user.password_hash)? {
            return Err(AppError::Unauthorized("Invalid credentials".into()));
        }

        let token = create_token(user.id, &user.role, &config.jwt_secret, &config.jwt_expires_in)?;
        Ok(token)
    }

    pub async fn get_profile(
        db: &DatabaseConnection,
        user_id: Uuid,
    ) -> Result<UserModel, AppError> {
        User::find_by_id(user_id)
            .one(db)
            .await?
            .ok_or_else(|| AppError::NotFound("User not found".into()))
    }
}
