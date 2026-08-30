use actix_web::{web, HttpResponse, HttpRequest};
use crate::state::AppState;
use crate::services::stats_service::StatsService;
use crate::error::AppError;
use crate::auth::jwt::Claims;
use actix_web::HttpMessage;

pub async fn get_stats(
    req: HttpRequest,
    state: web::Data<AppState>,
) -> Result<HttpResponse, AppError> {
    let claims = req.extensions().get::<Claims>()
        .cloned()
        .ok_or_else(|| AppError::Unauthorized("Missing auth context".into()))?;

    let stats = StatsService::get_stats(&state.db, claims.sub).await?;

    Ok(HttpResponse::Ok().json(stats))
}
