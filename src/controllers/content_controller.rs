use actix_web::{web, HttpResponse, HttpRequest};
use serde::Deserialize;
use crate::state::AppState;
use crate::error::AppError;
use crate::auth::jwt::Claims;
use actix_web::HttpMessage;
use sea_orm::{entity::prelude::*, ActiveValue, QueryOrder};
use crate::models::content_block;
use uuid::Uuid;
use chrono::Utc;

#[derive(Deserialize)]
pub struct CreateContentReq {
    pub slug: String,
    pub content_type: String,
    pub title: String,
    pub content: String,
}

#[derive(Deserialize)]
pub struct UpdateContentReq {
    pub title: String,
    pub content: String,
}

pub async fn list_content(
    state: web::Data<AppState>,
    path: web::Path<String>, // content_type
) -> Result<HttpResponse, AppError> {
    let content_type = path.into_inner();
    
    // Start with DB blocks
    let mut blocks = content_block::Entity::find()
        .filter(content_block::Column::ContentType.eq(content_type.clone()))
        .order_by_desc(content_block::Column::CreatedAt)
        .all(&state.db)
        .await
        .map_err(AppError::from)?;

    // If type is "doc", also check the /docs folder
    if content_type == "doc" {
        if let Ok(entries) = std::fs::read_dir("./docs") {
            for entry in entries.flatten() {
                if let Some(name) = entry.file_name().to_str() {
                    if name.ends_with(".mdx") {
                        let slug = name.replace(".mdx", "");
                        // Only add if not already in DB (or we could prioritize files)
                        if !blocks.iter().any(|b| b.slug == slug) {
                            blocks.push(content_block::Model {
                                id: Uuid::new_v4(),
                                slug: slug.clone(),
                                content_type: "doc".into(),
                                title: slug.replace("-", " ").to_uppercase(),
                                content: "".into(), // Don't load content for list
                                created_at: Utc::now().into(),
                                updated_at: Utc::now().into(),
                            });
                        }
                    }
                }
            }
        }
    }
    
    Ok(HttpResponse::Ok().json(blocks))
}

pub async fn get_content(
    state: web::Data<AppState>,
    path: web::Path<(String, String)>, // (content_type, slug)
) -> Result<HttpResponse, AppError> {
    let (content_type, slug) = path.into_inner();

    // 1. Check filesystem first for "VS Code Style" feel
    if content_type == "doc" {
        let file_path = format!("./docs/{}.mdx", slug);
        if let Ok(content) = std::fs::read_to_string(&file_path) {
            return Ok(HttpResponse::Ok().json(content_block::Model {
                id: Uuid::nil(),
                slug: slug.clone(),
                content_type: "doc".into(),
                title: slug.replace("-", " ").to_uppercase(),
                content,
                created_at: Utc::now().into(),
                updated_at: Utc::now().into(),
            }));
        }
    }

    // 2. Fallback to DB
    let block = content_block::Entity::find()
        .filter(content_block::Column::ContentType.eq(content_type))
        .filter(content_block::Column::Slug.eq(slug))
        .one(&state.db)
        .await
        .map_err(AppError::from)?;
    
    match block {
        Some(b) => Ok(HttpResponse::Ok().json(b)),
        None => Err(AppError::NotFound("Content not found".into())),
    }
}

pub async fn create_content(
    req: HttpRequest,
    state: web::Data<AppState>,
    body: web::Json<CreateContentReq>,
) -> Result<HttpResponse, AppError> {
    // Basic auth check
    let _claims = req.extensions().get::<Claims>()
        .cloned()
        .ok_or_else(|| AppError::Unauthorized("Missing auth context".into()))?;

    let now = Utc::now().into();
    let new_block = content_block::ActiveModel {
        id: ActiveValue::Set(Uuid::new_v4()),
        slug: ActiveValue::Set(body.slug.clone()),
        content_type: ActiveValue::Set(body.content_type.clone()),
        title: ActiveValue::Set(body.title.clone()),
        content: ActiveValue::Set(body.content.clone()),
        created_at: ActiveValue::Set(now),
        updated_at: ActiveValue::Set(now),
    };

    let inserted = content_block::Entity::insert(new_block)
        .exec_with_returning(&state.db)
        .await
        .map_err(AppError::from)?;
    
    Ok(HttpResponse::Created().json(inserted))
}

pub async fn update_content(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<Uuid>,
    body: web::Json<UpdateContentReq>,
) -> Result<HttpResponse, AppError> {
    let _claims = req.extensions().get::<Claims>()
        .cloned()
        .ok_or_else(|| AppError::Unauthorized("Missing auth context".into()))?;

    let id = path.into_inner();
    let mut block: content_block::ActiveModel = content_block::Entity::find_by_id(id)
        .one(&state.db)
        .await
        .map_err(AppError::from)?
        .ok_or_else(|| AppError::NotFound("Content not found".into()))?
        .into();

    block.title = ActiveValue::Set(body.title.clone());
    block.content = ActiveValue::Set(body.content.clone());
    block.updated_at = ActiveValue::Set(Utc::now().into());

    let updated = block.update(&state.db)
        .await
        .map_err(AppError::from)?;

    Ok(HttpResponse::Ok().json(updated))
}

pub async fn delete_content(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<Uuid>,
) -> Result<HttpResponse, AppError> {
    let _claims = req.extensions().get::<Claims>()
        .cloned()
        .ok_or_else(|| AppError::Unauthorized("Missing auth context".into()))?;

    let id = path.into_inner();
    content_block::Entity::delete_by_id(id)
        .exec(&state.db)
        .await
        .map_err(AppError::from)?;

    Ok(HttpResponse::NoContent().finish())
}
