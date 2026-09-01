use crate::auth::jwt::Claims;
use crate::error::AppError;
use crate::services::project_service::ProjectService;
use crate::state::AppState;
use actix_web::{web, HttpMessage, HttpRequest, HttpResponse};
use serde::Deserialize;
use uuid::Uuid;

#[derive(Deserialize)]
pub struct CreateProjectRequest {
    pub name: String,
    pub description: Option<String>,
}

pub async fn create_project(
    req: HttpRequest,
    state: web::Data<AppState>,
    body: web::Json<CreateProjectRequest>,
) -> Result<HttpResponse, AppError> {
    let claims = req
        .extensions()
        .get::<Claims>()
        .cloned()
        .ok_or_else(|| AppError::Unauthorized("Missing auth context".into()))?;

    let project = ProjectService::create_project(
        &state.db,
        claims.sub,
        body.name.clone(),
        body.description.clone(),
    )
    .await?;

    Ok(HttpResponse::Created().json(project))
}

pub async fn get_projects(
    req: HttpRequest,
    state: web::Data<AppState>,
) -> Result<HttpResponse, AppError> {
    let claims = req
        .extensions()
        .get::<Claims>()
        .cloned()
        .ok_or_else(|| AppError::Unauthorized("Missing auth context".into()))?;

    let projects = ProjectService::get_projects(&state.db, claims.sub).await?;
    Ok(HttpResponse::Ok().json(projects))
}

pub async fn get_project(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<Uuid>,
) -> Result<HttpResponse, AppError> {
    let claims = req
        .extensions()
        .get::<Claims>()
        .cloned()
        .ok_or_else(|| AppError::Unauthorized("Missing auth context".into()))?;

    let project = ProjectService::get_project(&state.db, path.into_inner(), claims.sub).await?;
    Ok(HttpResponse::Ok().json(project))
}

pub async fn delete_project(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<Uuid>,
) -> Result<HttpResponse, AppError> {
    let claims = req
        .extensions()
        .get::<Claims>()
        .cloned()
        .ok_or_else(|| AppError::Unauthorized("Missing auth context".into()))?;

    ProjectService::delete_project(&state.db, path.into_inner(), claims.sub).await?;
    Ok(HttpResponse::NoContent().finish())
}
