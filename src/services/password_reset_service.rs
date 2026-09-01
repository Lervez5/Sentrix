use crate::config::Config;
use crate::error::AppError;
use crate::services::mailer::{EmailMessage, EmailSender};
use chrono::{Duration, Utc};
use sea_orm::{ActiveModelTrait, ColumnTrait, DatabaseConnection, EntityTrait, QueryFilter, Set};
use std::sync::Arc;
use uuid::Uuid;

use crate::models::password_reset_token::{
    ActiveModel as PasswordResetActiveModel, Column as PasswordResetColumn, Entity as PasswordReset,
};
use crate::services::token;

pub struct PasswordResetService;

impl PasswordResetService {
    /// Always succeeds (to prevent email enumeration) but only sends an email
    /// if the user actually exists. Older pending tokens are invalidated.
    pub async fn request(
        db: &DatabaseConnection,
        config: &Config,
        mailer: &Arc<dyn EmailSender>,
        user_id: Uuid,
        email: &str,
        ip: Option<&str>,
    ) -> Result<(), AppError> {
        // Invalidate any prior pending tokens.
        let _ = PasswordReset::update_many()
            .set(PasswordResetActiveModel {
                used_at: Set(Some(Utc::now().into())),
                ..Default::default()
            })
            .filter(PasswordResetColumn::UserId.eq(user_id))
            .filter(PasswordResetColumn::UsedAt.is_null())
            .exec(db)
            .await?;

        let raw = token::new_raw_token();
        let hash = token::hash_token(&raw);
        let now = Utc::now();
        let expires_at = now + Duration::minutes(30);

        let model = PasswordResetActiveModel {
            id: Set(Uuid::new_v4()),
            user_id: Set(user_id),
            token_hash: Set(hash),
            expires_at: Set(expires_at.into()),
            used_at: Set(None),
            created_ip: Set(ip.map(|s| s.to_string())),
            created_at: Set(now.into()),
        };
        model.insert(db).await?;

        let link = format!(
            "{}/reset-password?token={}",
            config.web_app_url.trim_end_matches('/'),
            raw
        );
        let body = format!(
            "A password reset was requested for your Sentrix account.\n\nOpen this link within 30 minutes to choose a new password:\n\n{}\n\nIf you did not request this, you can safely ignore this email. Your password will remain unchanged.\n",
            link
        );
        let msg = EmailMessage {
            to: email.to_string(),
            subject: "Reset your Sentrix password".to_string(),
            text: body,
            html: None,
        };
        mailer.send(msg).await.map_err(|e| {
            tracing::error!("mailer error: {}", e);
            AppError::InternalServerError
        })?;
        Ok(())
    }

    pub async fn consume(db: &DatabaseConnection, raw_token: &str) -> Result<Uuid, AppError> {
        let hash = token::hash_token(raw_token);
        let row = PasswordReset::find()
            .filter(PasswordResetColumn::TokenHash.eq(hash))
            .one(db)
            .await?
            .ok_or_else(|| AppError::BadRequest("Invalid or expired reset token".into()))?;

        if row.used_at.is_some() {
            return Err(AppError::BadRequest("Reset token already used".into()));
        }
        if row.expires_at <= Utc::now().fixed_offset() {
            return Err(AppError::BadRequest(
                "Invalid or expired reset token".into(),
            ));
        }

        let mut active: PasswordResetActiveModel = row.clone().into();
        active.used_at = Set(Some(Utc::now().into()));
        active.update(db).await?;

        Ok(row.user_id)
    }
}
