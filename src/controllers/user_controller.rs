use actix_web::{web, HttpResponse, HttpRequest};
use crate::state::AppState;
use crate::services::user_service::UserService;
use crate::error::AppError;
use crate::auth::jwt::Claims;
use actix_web::HttpMessage;

pub async fn get_profile(
    req: HttpRequest,
    state: web::Data<AppState>,
) -> Result<HttpResponse, AppError> {
    let claims = req.extensions().get::<Claims>()
        .cloned()
        .ok_or_else(|| AppError::Unauthorized("Missing auth context".into()))?;

    let user = UserService::get_profile(&state.db, claims.sub).await?;
    
    Ok(HttpResponse::Ok().json(user))
}
