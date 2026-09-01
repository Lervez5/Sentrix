use crate::config::Config;
use crate::crypto::hashing::{hash_password, validate_password_strength};
use crate::error::AppError;
use sea_orm::{ActiveModelTrait, ColumnTrait, DatabaseConnection, EntityTrait, QueryFilter, Set};
use tracing::info;
use uuid::Uuid;

use crate::models::user::{Column as UserColumn, Entity as User};

/// On startup, if `BOOTSTRAP_ADMIN_EMAIL` + `BOOTSTRAP_ADMIN_PASSWORD` are
/// provided and the user does not exist, create them with the `Admin` role.
/// Refuses to run if both are not set together.
pub async fn ensure_bootstrap_admin(
    db: &DatabaseConnection,
    config: &Config,
) -> Result<(), AppError> {
    let (email, password) = match (
        config.bootstrap_admin_email.as_deref(),
        config.bootstrap_admin_password.as_deref(),
    ) {
        (Some(e), Some(p)) => (e, p),
        (None, None) => return Ok(()),
        _ => {
            return Err(AppError::InternalServerError);
        }
    };

    if let Some(existing) = User::find()
        .filter(UserColumn::Email.eq(email.to_string()))
        .one(db)
        .await?
    {
        if existing.role != "Admin" {
            info!(
                "Bootstrap admin email matches existing user but role is {}; promote to Admin",
                existing.role
            );
            let mut active: crate::models::user::ActiveModel = existing.into();
            active.role = Set("Admin".to_string());
            active.updated_at = Set(chrono::Utc::now().into());
            active.update(db).await?;
        }
        return Ok(());
    }

    validate_password_strength(password)?;
    let password_hash = hash_password(password)?;
    let username = email.split('@').next().unwrap_or("admin").to_string();
    let now = chrono::Utc::now();
    let admin = crate::models::user::ActiveModel {
        id: Set(Uuid::new_v4()),
        username: Set(username),
        email: Set(email.to_string()),
        password_hash: Set(password_hash),
        role: Set("Admin".to_string()),
        created_at: Set(now.into()),
        updated_at: Set(now.into()),
        email_verified_at: Set(Some(now.into())),
        is_active: Set(true),
        failed_login_attempts: Set(0),
        locked_until: Set(None),
        last_login_at: Set(None),
        last_login_ip: Set(None),
        password_changed_at: Set(None),
    };
    let inserted = admin.insert(db).await?;
    info!(
        "Created bootstrap admin {} ({}) with id {}",
        inserted.email, inserted.role, inserted.id
    );
    Ok(())
}
