use crate::config::Config;
use crate::error::AppError;
use chrono::{Duration, Utc};
use sea_orm::{
    ActiveModelTrait, ColumnTrait, DatabaseConnection, EntityTrait, PaginatorTrait, QueryFilter,
    QueryOrder, Set,
};
use uuid::Uuid;

use crate::models::refresh_token::{
    ActiveModel as RefreshTokenActiveModel, Column as RefreshTokenColumn, Entity as RefreshToken,
};
use crate::services::token;

pub struct RefreshTokenService;

impl RefreshTokenService {
    /// Issue a brand-new refresh token. The plaintext token is returned
    /// (set in an httpOnly cookie) and the SHA-256 hash is stored.
    pub async fn issue(
        db: &DatabaseConnection,
        config: &Config,
        user_id: Uuid,
        user_agent: Option<&str>,
        ip: Option<&str>,
    ) -> Result<(String, RefreshTokenModelLite), AppError> {
        let raw = token::new_raw_token();
        let hash = token::hash_token(&raw);
        let family_id = token::new_family_id();
        let now = Utc::now();
        let expires_at =
            now + Duration::from_std(config.refresh_expires_in).unwrap_or(Duration::days(7));
        let model = RefreshTokenActiveModel {
            id: Set(Uuid::new_v4()),
            user_id: Set(user_id),
            token_hash: Set(hash),
            family_id: Set(family_id),
            user_agent: Set(user_agent.map(|s| s.to_string())),
            ip: Set(ip.map(|s| s.to_string())),
            issued_at: Set(now.into()),
            expires_at: Set(expires_at.into()),
            revoked_at: Set(None),
            replaced_by_id: Set(None),
        };
        let inserted = model.insert(db).await?;
        let lite = RefreshTokenModelLite {
            id: inserted.id,
            family_id: inserted.family_id,
            expires_at: inserted.expires_at,
        };
        Ok((raw, lite))
    }

    /// Look up by token hash. Returns None if missing, expired, or revoked.
    pub async fn find_active(
        db: &DatabaseConnection,
        raw: &str,
    ) -> Result<Option<crate::models::refresh_token::Model>, AppError> {
        let hash = token::hash_token(raw);
        let row = RefreshToken::find()
            .filter(RefreshTokenColumn::TokenHash.eq(hash))
            .one(db)
            .await?;
        Ok(row.filter(|r| r.revoked_at.is_none() && r.expires_at > Utc::now().fixed_offset()))
    }

    /// Rotate a refresh token. Returns the new plaintext on success.
    /// If the presented token is already revoked, the whole family is
    /// revoked (reuse detection).
    pub async fn rotate(
        db: &DatabaseConnection,
        config: &Config,
        presented: crate::models::refresh_token::Model,
        user_agent: Option<&str>,
        ip: Option<&str>,
    ) -> Result<(String, crate::models::refresh_token::Model), AppError> {
        // Reuse detection
        if presented.revoked_at.is_some() {
            // Mark every token in the family as revoked.
            let _ = RefreshToken::update_many()
                .set(RefreshTokenActiveModel {
                    revoked_at: Set(Some(Utc::now().into())),
                    ..Default::default()
                })
                .filter(RefreshTokenColumn::FamilyId.eq(presented.family_id))
                .exec(db)
                .await?;
            return Err(AppError::Unauthorized(
                "Refresh token reuse detected".into(),
            ));
        }

        let (new_raw, new_lite) = Self::issue(
            db,
            config,
            presented.user_id,
            user_agent.or(presented.user_agent.as_deref()),
            ip.or(presented.ip.as_deref()),
        )
        .await?;

        // Mark the old token as revoked and link it to the replacement.
        let mut active: RefreshTokenActiveModel = presented.clone().into();
        active.revoked_at = Set(Some(Utc::now().into()));
        active.replaced_by_id = Set(Some(new_lite.id));
        active.update(db).await?;

        let new_row = RefreshToken::find_by_id(new_lite.id)
            .one(db)
            .await?
            .ok_or(AppError::InternalServerError)?;
        Ok((new_raw, new_row))
    }

    pub async fn revoke(db: &DatabaseConnection, id: Uuid) -> Result<(), AppError> {
        let active: RefreshTokenActiveModel = match RefreshToken::find_by_id(id).one(db).await? {
            Some(r) => r.into(),
            None => return Ok(()),
        };
        let mut active = active;
        active.revoked_at = Set(Some(Utc::now().into()));
        active.update(db).await?;
        Ok(())
    }

    pub async fn revoke_all_for_user(
        db: &DatabaseConnection,
        user_id: Uuid,
    ) -> Result<u64, AppError> {
        let result = RefreshToken::update_many()
            .set(RefreshTokenActiveModel {
                revoked_at: Set(Some(Utc::now().into())),
                ..Default::default()
            })
            .filter(RefreshTokenColumn::UserId.eq(user_id))
            .exec(db)
            .await?;
        Ok(result.rows_affected)
    }

    pub async fn list_active_for_user(
        db: &DatabaseConnection,
        user_id: Uuid,
    ) -> Result<Vec<crate::models::refresh_token::Model>, AppError> {
        let now: chrono::DateTime<chrono::Utc> = Utc::now();
        RefreshToken::find()
            .filter(RefreshTokenColumn::UserId.eq(user_id))
            .filter(RefreshTokenColumn::RevokedAt.is_null())
            .filter(RefreshTokenColumn::ExpiresAt.gt(now))
            .order_by_desc(RefreshTokenColumn::IssuedAt)
            .all(db)
            .await
            .map_err(AppError::from)
    }
}

#[derive(Debug, Clone)]
pub struct RefreshTokenModelLite {
    pub id: Uuid,
    pub family_id: Uuid,
    pub expires_at: chrono::DateTime<chrono::FixedOffset>,
}
