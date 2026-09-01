use crate::config::Config;
use crate::error::AppError;
use crate::services::mailer::{build_default_mailer, EmailMessage, EmailSender};
use chrono::{Duration, Utc};
use sea_orm::{ActiveModelTrait, ColumnTrait, DatabaseConnection, EntityTrait, QueryFilter, Set};
use std::sync::Arc;
use uuid::Uuid;

use crate::models::email_verification_token::{
    ActiveModel as EmailVerificationActiveModel, Column as EmailVerificationColumn,
    Entity as EmailVerification,
};
use crate::services::token;

pub struct EmailVerificationService;

impl EmailVerificationService {
    /// Create a fresh verification token, send it via the mailer, and persist
    /// the hash. Older pending tokens for the same user are invalidated.
    pub async fn create_and_send(
        db: &DatabaseConnection,
        config: &Config,
        mailer: &Arc<dyn EmailSender>,
        user_id: Uuid,
        email: &str,
    ) -> Result<(), AppError> {
        // Invalidate any prior pending tokens.
        let _ = EmailVerification::update_many()
            .set(EmailVerificationActiveModel {
                consumed_at: Set(Some(Utc::now().into())),
                ..Default::default()
            })
            .filter(EmailVerificationColumn::UserId.eq(user_id))
            .filter(EmailVerificationColumn::ConsumedAt.is_null())
            .exec(db)
            .await?;

        let raw = token::new_raw_token();
        let hash = token::hash_token(&raw);
        let now = Utc::now();
        let expires_at = now + Duration::hours(24);

        let model = EmailVerificationActiveModel {
            id: Set(Uuid::new_v4()),
            user_id: Set(user_id),
            token_hash: Set(hash),
            expires_at: Set(expires_at.into()),
            consumed_at: Set(None),
            created_at: Set(now.into()),
        };
        model.insert(db).await?;

        let link = format!(
            "{}/verify-email?token={}",
            config.web_app_url.trim_end_matches('/'),
            raw
        );
        let body = format!(
            "Welcome to Sentrix.\n\nConfirm your email by opening this link (valid for 24 hours):\n\n{}\n\nIf you did not create this account, please ignore this email.\n",
            link
        );
        let msg = EmailMessage {
            to: email.to_string(),
            subject: "Verify your Sentrix email".to_string(),
            text: body,
            html: None,
        };
        mailer.send(msg).await.map_err(|e| {
            tracing::error!("mailer error: {}", e);
            AppError::InternalServerError
        })?;
        Ok(())
    }

    /// Consume a verification token. Marks the token used and updates the user.
    pub async fn consume(db: &DatabaseConnection, raw_token: &str) -> Result<Uuid, AppError> {
        let hash = token::hash_token(raw_token);
        let row = EmailVerification::find()
            .filter(EmailVerificationColumn::TokenHash.eq(hash))
            .one(db)
            .await?
            .ok_or_else(|| AppError::BadRequest("Invalid or expired verification token".into()))?;

        if row.consumed_at.is_some() {
            return Err(AppError::BadRequest(
                "Verification token already used".into(),
            ));
        }
        if row.expires_at <= Utc::now().fixed_offset() {
            return Err(AppError::BadRequest(
                "Invalid or expired verification token".into(),
            ));
        }

        let mut active: EmailVerificationActiveModel = row.clone().into();
        active.consumed_at = Set(Some(Utc::now().into()));
        active.update(db).await?;

        Ok(row.user_id)
    }
}

/// Build the default mailer. Re-exported here for convenience.
pub use crate::services::mailer::build_default_mailer_arc;
