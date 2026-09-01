use sea_orm_migration::prelude::*;

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        // 1. Create the environments table
        manager
            .create_table(
                Table::create()
                    .table(Environment::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(Environment::Id)
                            .uuid()
                            .not_null()
                            .primary_key(),
                    )
                    .col(ColumnDef::new(Environment::ProjectId).uuid().not_null())
                    .col(ColumnDef::new(Environment::Name).string().not_null())
                    .col(ColumnDef::new(Environment::Description).text().null())
                    .col(
                        ColumnDef::new(Environment::CreatedAt)
                            .timestamp_with_time_zone()
                            .not_null()
                            .default(Expr::current_timestamp()),
                    )
                    .col(
                        ColumnDef::new(Environment::UpdatedAt)
                            .timestamp_with_time_zone()
                            .not_null()
                            .default(Expr::current_timestamp()),
                    )
                    .foreign_key(
                        ForeignKey::create()
                            .name("fk-environment-project_id")
                            .from(Environment::Table, Environment::ProjectId)
                            .to(Project::Table, Project::Id)
                            .on_delete(ForeignKeyAction::Cascade),
                    )
                    .to_owned(),
            )
            .await?;

        // 2. Add environment_id FK column to keys (nullable for backward-compatibility)
        manager
            .alter_table(
                Table::alter()
                    .table(Key::Table)
                    .add_column(ColumnDef::new(Key::EnvironmentId).uuid().null())
                    .to_owned(),
            )
            .await?;

        // 3. Add the FK constraint on keys.environment_id
        manager
            .create_foreign_key(
                ForeignKey::create()
                    .name("fk-key-environment_id")
                    .from(Key::Table, Key::EnvironmentId)
                    .to(Environment::Table, Environment::Id)
                    .on_delete(ForeignKeyAction::SetNull)
                    .to_owned(),
            )
            .await
    }

    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        // Drop FK on keys first
        manager
            .drop_foreign_key(
                ForeignKey::drop()
                    .name("fk-key-environment_id")
                    .table(Key::Table)
                    .to_owned(),
            )
            .await?;

        // Drop environment_id column from keys
        manager
            .alter_table(
                Table::alter()
                    .table(Key::Table)
                    .drop_column(Key::EnvironmentId)
                    .to_owned(),
            )
            .await?;

        // Drop environments table
        manager
            .drop_table(Table::drop().table(Environment::Table).to_owned())
            .await
    }
}

#[derive(Iden)]
enum Environment {
    Table,
    Id,
    ProjectId,
    Name,
    Description,
    CreatedAt,
    UpdatedAt,
}

#[derive(Iden)]
enum Project {
    #[iden = "projects"]
    Table,
    Id,
}

#[derive(Iden)]
enum Key {
    #[iden = "keys"]
    Table,
    EnvironmentId,
}
