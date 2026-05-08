use sea_orm::{
    DatabaseConnection, EntityTrait, QueryFilter, ColumnTrait,
    ActiveModelTrait, Set,
};
use uuid::Uuid;
use chrono::Utc;
use crate::models::environment::{
    Entity as Environment, Model as EnvironmentModel,
    ActiveModel as EnvironmentActiveModel, Column as EnvironmentColumn,
};
use crate::models::project::{Entity as Project, Column as ProjectColumn};
use crate::error::AppError;
use tracing::info;

pub struct EnvironmentService;

impl EnvironmentService {
    /// Verify the project belongs to the given user, then create an environment under it.
    pub async fn create_environment(
        db: &DatabaseConnection,
        user_id: Uuid,
        project_id: Uuid,
        name: String,
        description: Option<String>,
    ) -> Result<EnvironmentModel, AppError> {
        // Ownership check
        Project::find_by_id(project_id)
            .filter(ProjectColumn::UserId.eq(user_id))
            .one(db)
            .await?
            .ok_or_else(|| AppError::NotFound("Project not found".into()))?;

        let active_model = EnvironmentActiveModel {
            id: Set(Uuid::new_v4()),
            project_id: Set(project_id),
            name: Set(name.clone()),
            description: Set(description),
            created_at: Set(Utc::now().into()),
            updated_at: Set(Utc::now().into()),
        };

        let result = active_model.insert(db).await?;
        info!(
            "Created environment '{}' ({}) for project {} / user {}",
            name, result.id, project_id, user_id
        );
        Ok(result)
    }

    /// List all environments for a project, scoped to the authenticated user.
    pub async fn get_environments(
        db: &DatabaseConnection,
        user_id: Uuid,
        project_id: Uuid,
    ) -> Result<Vec<EnvironmentModel>, AppError> {
        // Ownership check
        Project::find_by_id(project_id)
            .filter(ProjectColumn::UserId.eq(user_id))
            .one(db)
            .await?
            .ok_or_else(|| AppError::NotFound("Project not found".into()))?;

        Environment::find()
            .filter(EnvironmentColumn::ProjectId.eq(project_id))
            .all(db)
            .await
            .map_err(AppError::from)
    }

    /// Fetch a single environment by ID, verifying project ownership via user_id.
    pub async fn get_environment(
        db: &DatabaseConnection,
        env_id: Uuid,
        user_id: Uuid,
    ) -> Result<EnvironmentModel, AppError> {
        let env = Environment::find_by_id(env_id)
            .one(db)
            .await?
            .ok_or_else(|| AppError::NotFound("Environment not found".into()))?;

        // Ensure the parent project is owned by this user
        Project::find_by_id(env.project_id)
            .filter(ProjectColumn::UserId.eq(user_id))
            .one(db)
            .await?
            .ok_or_else(|| AppError::Forbidden("Access denied".into()))?;

        Ok(env)
    }

    /// Delete an environment by ID (cascades keys via FK SET NULL).
    pub async fn delete_environment(
        db: &DatabaseConnection,
        env_id: Uuid,
        user_id: Uuid,
    ) -> Result<u64, AppError> {
        // Ownership check before delete
        let env = Environment::find_by_id(env_id)
            .one(db)
            .await?
            .ok_or_else(|| AppError::NotFound("Environment not found".into()))?;

        Project::find_by_id(env.project_id)
            .filter(ProjectColumn::UserId.eq(user_id))
            .one(db)
            .await?
            .ok_or_else(|| AppError::Forbidden("Access denied".into()))?;

        let result = Environment::delete_by_id(env_id).exec(db).await?;

        if result.rows_affected == 0 {
            return Err(AppError::NotFound("Environment not found".into()));
        }

        info!("Deleted environment {} for user {}", env_id, user_id);
        Ok(result.rows_affected)
    }
}
