use crate::auth::jwt::Claims;
use crate::error::AppError;
use crate::services::key_service::KeyService;
use crate::state::AppState;
use actix_web::HttpMessage;
use actix_web::{web, HttpRequest, HttpResponse};
use serde::Deserialize;
use uuid::Uuid;

#[derive(Deserialize)]
pub struct StoreKeyRequest {
    pub name: String,
    pub value: String,
    pub environment_id: Option<Uuid>,
}

#[derive(Deserialize)]
pub struct KeyQueryParams {
    pub env_id: Option<Uuid>,
}

pub async fn store_key(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<Uuid>,
    body: web::Json<StoreKeyRequest>,
) -> Result<HttpResponse, AppError> {
    let claims = req
        .extensions()
        .get::<Claims>()
        .cloned()
        .ok_or_else(|| AppError::Unauthorized("Missing auth context".into()))?;

    let project_id = path.into_inner();
    let key = KeyService::store_key(
        &state.db,
        claims.sub,
        project_id,
        body.name.clone(),
        body.value.clone(),
        &state.config.master_key,
        body.environment_id,
    )
    .await?;

    Ok(HttpResponse::Created().json(key))
}

pub async fn get_keys(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<Uuid>,
    query: web::Query<KeyQueryParams>,
) -> Result<HttpResponse, AppError> {
    let claims = req
        .extensions()
        .get::<Claims>()
        .cloned()
        .ok_or_else(|| AppError::Unauthorized("Missing auth context".into()))?;

    let project_id = path.into_inner();
    let keys = KeyService::get_keys(&state.db, claims.sub, project_id, query.env_id).await?;
    Ok(HttpResponse::Ok().json(keys))
}

pub async fn decrypt_key(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<Uuid>,
) -> Result<HttpResponse, AppError> {
    let claims = req
        .extensions()
        .get::<Claims>()
        .cloned()
        .ok_or_else(|| AppError::Unauthorized("Missing auth context".into()))?;

    let key_id = path.into_inner();
    let decrypted_value =
        KeyService::get_decrypted_key(&state.db, key_id, claims.sub, &state.config.master_key)
            .await?;

    Ok(HttpResponse::Ok().json(serde_json::json!({ "decrypted_value": decrypted_value })))
}

pub async fn get_decrypted_keys(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<Uuid>,
    query: web::Query<KeyQueryParams>,
) -> Result<HttpResponse, AppError> {
    let claims = req
        .extensions()
        .get::<Claims>()
        .cloned()
        .ok_or_else(|| AppError::Unauthorized("Missing auth context".into()))?;

    let project_id = path.into_inner();
    let keys = KeyService::get_decrypted_keys(
        &state.db,
        claims.sub,
        project_id,
        &state.config.master_key,
        query.env_id,
    )
    .await?;

    Ok(HttpResponse::Ok().json(keys))
}

pub async fn delete_key(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<Uuid>,
) -> Result<HttpResponse, AppError> {
    let claims = req
        .extensions()
        .get::<Claims>()
        .cloned()
        .ok_or_else(|| AppError::Unauthorized("Missing auth context".into()))?;

    let key_id = path.into_inner();
    KeyService::delete_key(&state.db, key_id, claims.sub).await?;

    Ok(HttpResponse::NoContent().finish())
}

#[derive(Deserialize)]
pub struct UpdateKeyRequest {
    pub name: Option<String>,
    pub value: Option<String>,
    pub environment_id: Option<Option<Uuid>>,
}

pub async fn update_key(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<Uuid>,
    body: web::Json<UpdateKeyRequest>,
) -> Result<HttpResponse, AppError> {
    let claims = req
        .extensions()
        .get::<Claims>()
        .cloned()
        .ok_or_else(|| AppError::Unauthorized("Missing auth context".into()))?;

    let key_id = path.into_inner();
    let key = KeyService::update_key(
        &state.db,
        key_id,
        claims.sub,
        body.name.clone(),
        body.value.clone(),
        body.environment_id,
        &state.config.master_key,
    )
    .await?;

    Ok(HttpResponse::Ok().json(key))
}
