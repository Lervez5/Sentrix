use crate::error::AppError;
use chrono::Utc;
use sea_orm::entity::prelude::*;
use sea_orm::{DatabaseConnection, Set};
use serde_json::Value as JsonValue;
use uuid::Uuid;

use crate::models::auth_event::{ActiveModel as AuthEventActiveModel, Entity as AuthEvent};

pub struct AuditService;

impl AuditService {
    pub async fn record(
        db: &DatabaseConnection,
        user_id: Option<Uuid>,
        event: &str,
        ip: Option<&str>,
        user_agent: Option<&str>,
        meta: Option<JsonValue>,
    ) -> Result<(), AppError> {
        let model = AuthEventActiveModel {
            id: Set(Uuid::new_v4()),
            user_id: Set(user_id),
            event: Set(event.to_string()),
            ip: Set(ip.map(|s| s.to_string())),
            user_agent: Set(user_agent.map(|s| s.to_string())),
            meta: Set(meta),
            created_at: Set(Utc::now().into()),
        };
        AuthEvent::insert(model)
            .exec(db)
            .await
            .map_err(AppError::from)?;
        Ok(())
    }

    pub async fn list_for_user(
        db: &DatabaseConnection,
        user_id: Uuid,
        limit: u64,
    ) -> Result<Vec<crate::models::auth_event::Model>, AppError> {
        use sea_orm::{ColumnTrait, EntityTrait, PaginatorTrait, QueryFilter, QueryOrder};
        let rows = AuthEvent::find()
            .filter(crate::models::auth_event::Column::UserId.eq(user_id))
            .order_by_desc(crate::models::auth_event::Column::CreatedAt)
            .all(db)
            .await
            .map_err(AppError::from)?;
        Ok(rows.into_iter().take(limit as usize).collect())
    }
}
