use crate::error::AppError;
use crate::middleware::role::AuthUser;
use crate::services::audit_service::AuditService;
use crate::services::user_service::UserService;
use crate::state::AppState;
use actix_web::{web, HttpResponse};
use serde::Serialize;

#[derive(Serialize)]
pub struct AuthEventView {
    pub id: uuid::Uuid,
    pub event: String,
    pub ip: Option<String>,
    pub user_agent: Option<String>,
    pub created_at: chrono::DateTime<chrono::Utc>,
}

pub async fn get_profile(
    auth: AuthUser,
    state: web::Data<AppState>,
) -> Result<HttpResponse, AppError> {
    let user = UserService::get_profile(&state.db, auth.claims.sub).await?;
    Ok(HttpResponse::Ok().json(user))
}

pub async fn my_audit_log(
    auth: AuthUser,
    state: web::Data<AppState>,
) -> Result<HttpResponse, AppError> {
    let events = AuditService::list_for_user(&state.db, auth.claims.sub, 200).await?;
    let body: Vec<AuthEventView> = events
        .into_iter()
        .map(|e| AuthEventView {
            id: e.id,
            event: e.event,
            ip: e.ip,
            user_agent: e.user_agent,
            created_at: e.created_at.with_timezone(&chrono::Utc),
        })
        .collect();
    Ok(HttpResponse::Ok().json(body))
}
