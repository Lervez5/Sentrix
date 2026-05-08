use sea_orm::{DatabaseConnection, EntityTrait, QueryFilter, ColumnTrait, ActiveModelTrait, Set};
use uuid::Uuid;
use chrono::Utc;
use crate::models::project::{Entity as Project, Model as ProjectModel, ActiveModel as ProjectActiveModel, Column as ProjectColumn};
use crate::error::AppError;
use tracing::info;

pub struct ProjectService;

impl ProjectService {
    pub async fn create_project(
        db: &DatabaseConnection,
        user_id: Uuid,
        name: String,
        description: Option<String>,
    ) -> Result<ProjectModel, AppError> {
        let active_model = ProjectActiveModel {
            id: Set(Uuid::new_v4()),
            user_id: Set(user_id),
            name: Set(name),
            description: Set(description),
            created_at: Set(Utc::now().into()),
            updated_at: Set(Utc::now().into()),
        };

        let result = active_model.insert(db).await?;
        info!("Created new project {} for user: {}", result.id, user_id);
        Ok(result)
    }

    pub async fn get_projects(
        db: &DatabaseConnection,
        user_id: Uuid,
    ) -> Result<Vec<ProjectModel>, AppError> {
        Project::find()
            .filter(ProjectColumn::UserId.eq(user_id))
            .all(db)
            .await
            .map_err(AppError::from)
    }

    pub async fn get_project(
        db: &DatabaseConnection,
        project_id: Uuid,
        user_id: Uuid,
    ) -> Result<ProjectModel, AppError> {
        let project = Project::find_by_id(project_id)
            .filter(ProjectColumn::UserId.eq(user_id))
            .one(db)
            .await?
            .ok_or_else(|| AppError::NotFound("Project not found".into()))?;

        Ok(project)
    }
    
    pub async fn delete_project(
        db: &DatabaseConnection,
        project_id: Uuid,
        user_id: Uuid,
    ) -> Result<u64, AppError> {
        let result = Project::delete_by_id(project_id)
            .filter(ProjectColumn::UserId.eq(user_id))
            .exec(db)
            .await?;
        
        if result.rows_affected == 0 {
            return Err(AppError::NotFound("Project not found".into()));
        }

        Ok(result.rows_affected)
    }
}
