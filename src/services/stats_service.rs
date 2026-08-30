use sea_orm::{
    DatabaseConnection, EntityTrait, QueryFilter, ColumnTrait, PaginatorTrait,
    sea_query::IntoCondition,
};
use uuid::Uuid;
use crate::models::project::{Entity as Project, Column as ProjectColumn};
use crate::models::environment::{Entity as Environment, Column as EnvironmentColumn};
use crate::models::key::{Entity as Key, Column as KeyColumn};
use crate::error::AppError;

#[derive(serde::Serialize)]
pub struct Stats {
    pub projects: u64,
    pub environments: u64,
    pub secrets: u64,
}

pub struct StatsService;

impl StatsService {
    /// Aggregate counts for the authenticated user: owned projects,
    /// environments belonging to those projects, and secrets owned by the user.
    pub async fn get_stats(
        db: &DatabaseConnection,
        user_id: Uuid,
    ) -> Result<Stats, AppError> {
        let projects = Project::find()
            .filter(ProjectColumn::UserId.eq(user_id))
            .all(db)
            .await
            .map_err(AppError::from)?;

        let project_ids: Vec<Uuid> = projects.iter().map(|p| p.id).collect();

        let environments = if project_ids.is_empty() {
            0
        } else {
            Environment::find()
                .filter(EnvironmentColumn::ProjectId.is_in(project_ids).into_condition())
                .count(db)
                .await
                .map_err(AppError::from)?
        };

        let secrets = Key::find()
            .filter(KeyColumn::UserId.eq(user_id))
            .count(db)
            .await
            .map_err(AppError::from)?;

        Ok(Stats {
            projects: projects.len() as u64,
            environments,
            secrets,
        })
    }
}
