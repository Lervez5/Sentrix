use crate::auth::jwt::Claims;
use crate::error::AppError;
use crate::services::environment_service::EnvironmentService;
use crate::state::AppState;
use actix_web::{web, HttpMessage, HttpRequest, HttpResponse};
use serde::Deserialize;
use uuid::Uuid;

#[derive(Deserialize)]
pub struct CreateEnvironmentRequest {
    pub name: String,
    pub description: Option<String>,
}

pub async fn create_environment(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<Uuid>,
    body: web::Json<CreateEnvironmentRequest>,
) -> Result<HttpResponse, AppError> {
    let claims = req
        .extensions()
        .get::<Claims>()
        .cloned()
        .ok_or_else(|| AppError::Unauthorized("Missing auth context".into()))?;

    let project_id = path.into_inner();
    let env = EnvironmentService::create_environment(
        &state.db,
        claims.sub,
        project_id,
        body.name.clone(),
        body.description.clone(),
    )
    .await?;

    Ok(HttpResponse::Created().json(env))
}

pub async fn get_environments(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<Uuid>,
) -> Result<HttpResponse, AppError> {
    let claims = req
        .extensions()
        .get::<Claims>()
        .cloned()
        .ok_or_else(|| AppError::Unauthorized("Missing auth context".into()))?;

    let project_id = path.into_inner();
    let envs = EnvironmentService::get_environments(&state.db, claims.sub, project_id).await?;
    Ok(HttpResponse::Ok().json(envs))
}

pub async fn get_environment(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<Uuid>,
) -> Result<HttpResponse, AppError> {
    let claims = req
        .extensions()
        .get::<Claims>()
        .cloned()
        .ok_or_else(|| AppError::Unauthorized("Missing auth context".into()))?;

    let env_id = path.into_inner();
    let env = EnvironmentService::get_environment(&state.db, env_id, claims.sub).await?;
    Ok(HttpResponse::Ok().json(env))
}

pub async fn delete_environment(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<Uuid>,
) -> Result<HttpResponse, AppError> {
    let claims = req
        .extensions()
        .get::<Claims>()
        .cloned()
        .ok_or_else(|| AppError::Unauthorized("Missing auth context".into()))?;

    let env_id = path.into_inner();
    EnvironmentService::delete_environment(&state.db, env_id, claims.sub).await?;
    Ok(HttpResponse::NoContent().finish())
}
