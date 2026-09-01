use crate::auth::jwt::{create_access_token, TokenPair};
use crate::config::Config;
use crate::crypto::hashing::{
    dummy_hash, hash_password, validate_password_strength, verify_password,
};
use crate::dto::user::UserResponse;
use crate::error::AppError;
use crate::models::user::{
    ActiveModel as UserActiveModel, Column as UserColumn, Entity as User, Model as UserModel,
};
use sea_orm::{ActiveModelTrait, ColumnTrait, DatabaseConnection, EntityTrait, QueryFilter, Set};
use std::time::Duration;
use uuid::Uuid;

pub const MAX_FAILED_LOGINS: i32 = 5;
pub const LOCKOUT_DURATION: Duration = Duration::from_secs(15 * 60);

pub struct UserService;

pub struct LoginOutcome {
    pub user: UserModel,
    pub token: TokenPair,
}

impl UserService {
    pub async fn register(
        db: &DatabaseConnection,
        username: String,
        email: String,
        password: String,
    ) -> Result<UserModel, AppError> {
        validate_password_strength(&password)?;
        if username.chars().count() < 3 || username.chars().count() > 50 {
            return Err(AppError::BadRequest(
                "Username must be 3-50 characters".into(),
            ));
        }

        // Reject duplicate username OR email.
        if User::find()
            .filter(UserColumn::Username.eq(username.clone()))
            .one(db)
            .await?
            .is_some()
        {
            return Err(AppError::BadRequest("Username already taken".into()));
        }
        if User::find()
            .filter(UserColumn::Email.eq(email.clone()))
            .one(db)
            .await?
            .is_some()
        {
            return Err(AppError::BadRequest("Email already registered".into()));
        }

        let now = chrono::Utc::now();
        let password_hash = hash_password(&password)?;
        let user = UserActiveModel {
            id: Set(Uuid::new_v4()),
            username: Set(username),
            email: Set(email),
            password_hash: Set(password_hash),
            role: Set("User".to_string()),
            created_at: Set(now.into()),
            updated_at: Set(now.into()),
            email_verified_at: Set(None),
            is_active: Set(true),
            failed_login_attempts: Set(0),
            locked_until: Set(None),
            last_login_at: Set(None),
            last_login_ip: Set(None),
            password_changed_at: Set(None),
        };
        let result = user.insert(db).await?;
        Ok(result)
    }

    /// Constant-time login by username or email.
    pub async fn login(
        db: &DatabaseConnection,
        config: &Config,
        identifier: &str,
        password: &str,
        ip: Option<&str>,
    ) -> Result<LoginOutcome, AppError> {
        let identifier = identifier.trim();
        if identifier.is_empty() {
            return Err(AppError::Unauthorized("Invalid credentials".into()));
        }

        let lookup = User::find()
            .filter(
                UserColumn::Username
                    .eq(identifier)
                    .or(UserColumn::Email.eq(identifier)),
            )
            .one(db)
            .await?;

        // Constant-time: if user is missing, verify against a dummy hash.
        let (user, ok) = match lookup {
            Some(u) => {
                // Check lockout / active status FIRST so a locked account
                // never reveals anything (including that the password is
                // correct) to the caller.
                if let Some(locked_until) = u.locked_until {
                    if locked_until > chrono::Utc::now().fixed_offset() {
                        return Err(AppError::Unauthorized(
                            "Account temporarily locked; try again later".into(),
                        ));
                    }
                }
                if !u.is_active {
                    return Err(AppError::Unauthorized("Account is disabled".into()));
                }
                let ok = verify_password(password, &u.password_hash)?;
                (u, ok)
            }
            None => {
                // Touch the dummy hash so timing doesn't reveal absence.
                let _ = verify_password(password, dummy_hash())?;
                (return Err(AppError::Unauthorized("Invalid credentials".into())))
            }
        };

        if !ok {
            Self::record_failed_login(db, user.id, user.failed_login_attempts).await?;
            return Err(AppError::Unauthorized("Invalid credentials".into()));
        }

        // Success: clear counters, update last login.
        let now = chrono::Utc::now();
        let mut active: UserActiveModel = user.clone().into();
        active.failed_login_attempts = Set(0);
        active.locked_until = Set(None);
        active.last_login_at = Set(Some(now.into()));
        active.last_login_ip = Set(ip.map(|s| s.to_string()));
        active.updated_at = Set(now.into());
        active.update(db).await?;

        let token = create_access_token(user.id, &user.role, config)?;
        Ok(LoginOutcome { user, token })
    }

    async fn record_failed_login(
        db: &DatabaseConnection,
        user_id: Uuid,
        current: i32,
    ) -> Result<(), AppError> {
        let now = chrono::Utc::now();
        let next = current + 1;
        let mut active: UserActiveModel = match User::find_by_id(user_id).one(db).await? {
            Some(u) => u.into(),
            None => return Ok(()),
        };
        active.failed_login_attempts = Set(next);
        if next >= MAX_FAILED_LOGINS {
            let until = now
                + chrono::Duration::from_std(LOCKOUT_DURATION)
                    .unwrap_or(chrono::Duration::minutes(15));
            active.locked_until = Set(Some(until.into()));
        }
        active.updated_at = Set(now.into());
        active.update(db).await?;
        Ok(())
    }

    pub async fn find_by_id(db: &DatabaseConnection, user_id: Uuid) -> Result<UserModel, AppError> {
        User::find_by_id(user_id)
            .one(db)
            .await?
            .ok_or_else(|| AppError::NotFound("User not found".into()))
    }

    pub async fn get_profile(
        db: &DatabaseConnection,
        user_id: Uuid,
    ) -> Result<UserResponse, AppError> {
        let user = Self::find_by_id(db, user_id).await?;
        Ok(user.into())
    }

    pub async fn change_password(
        db: &DatabaseConnection,
        user_id: Uuid,
        current_password: &str,
        new_password: &str,
    ) -> Result<(), AppError> {
        validate_password_strength(new_password)?;
        let user = Self::find_by_id(db, user_id).await?;
        if !verify_password(current_password, &user.password_hash)? {
            return Err(AppError::Unauthorized(
                "Current password is incorrect".into(),
            ));
        }
        let new_hash = hash_password(new_password)?;
        let now = chrono::Utc::now();
        let mut active: UserActiveModel = user.into();
        active.password_hash = Set(new_hash);
        active.password_changed_at = Set(Some(now.into()));
        active.updated_at = Set(now.into());
        active.update(db).await?;
        Ok(())
    }

    pub async fn set_password_hash(
        db: &DatabaseConnection,
        user_id: Uuid,
        new_hash: String,
    ) -> Result<(), AppError> {
        let user = Self::find_by_id(db, user_id).await?;
        let now = chrono::Utc::now();
        let mut active: UserActiveModel = user.into();
        active.password_hash = Set(new_hash);
        active.password_changed_at = Set(Some(now.into()));
        active.updated_at = Set(now.into());
        active.update(db).await?;
        Ok(())
    }

    pub async fn mark_email_verified(
        db: &DatabaseConnection,
        user_id: Uuid,
    ) -> Result<(), AppError> {
        let user = Self::find_by_id(db, user_id).await?;
        let now = chrono::Utc::now();
        let mut active: UserActiveModel = user.into();
        active.email_verified_at = Set(Some(now.into()));
        active.updated_at = Set(now.into());
        active.update(db).await?;
        Ok(())
    }

    pub async fn find_by_identifier(
        db: &DatabaseConnection,
        identifier: &str,
    ) -> Result<Option<UserModel>, AppError> {
        let identifier = identifier.trim();
        if identifier.is_empty() {
            return Ok(None);
        }
        let u = User::find()
            .filter(
                UserColumn::Username
                    .eq(identifier)
                    .or(UserColumn::Email.eq(identifier)),
            )
            .one(db)
            .await?;
        Ok(u)
    }
}
