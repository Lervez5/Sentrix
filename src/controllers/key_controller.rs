use actix_web::{web, HttpResponse, HttpRequest};
use serde::Deserialize;
use crate::state::AppState;
use crate::services::key_service::KeyService;
use crate::error::AppError;
use crate::auth::jwt::Claims;
use actix_web::HttpMessage;
use uuid::Uuid;

#[derive(Deserialize)]
pub struct StoreKeyRequest {
    pub name: String,
    pub value: String,
}

pub async fn store_key(
    req: HttpRequest,
    state: web::Data<AppState>,
    body: web::Json<StoreKeyRequest>,
) -> Result<HttpResponse, AppError> {
    let claims = req.extensions().get::<Claims>()
        .cloned()
        .ok_or_else(|| AppError::Unauthorized("Missing auth context".into()))?;

    let key = KeyService::store_key(
        &state.db,
        claims.sub,
        body.name.clone(),
        body.value.clone(),
        &state.config.master_key,
    ).await?;

    Ok(HttpResponse::Created().json(key))
}

pub async fn get_keys(
    req: HttpRequest,
    state: web::Data<AppState>,
) -> Result<HttpResponse, AppError> {
    let claims = req.extensions().get::<Claims>()
        .cloned()
        .ok_or_else(|| AppError::Unauthorized("Missing auth context".into()))?;

    let keys = KeyService::get_keys(&state.db, claims.sub).await?;
    Ok(HttpResponse::Ok().json(keys))
}

pub async fn decrypt_key(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<Uuid>,
) -> Result<HttpResponse, AppError> {
    let claims = req.extensions().get::<Claims>()
        .cloned()
        .ok_or_else(|| AppError::Unauthorized("Missing auth context".into()))?;

    let key_id = path.into_inner();
    let decrypted_value = KeyService::get_decrypted_key(
        &state.db,
        key_id,
        claims.sub,
        &state.config.master_key,
    ).await?;

    Ok(HttpResponse::Ok().json(serde_json::json!({ "decrypted_value": decrypted_value })))
}
