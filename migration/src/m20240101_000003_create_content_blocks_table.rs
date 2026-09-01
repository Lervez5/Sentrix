use sea_orm_migration::prelude::*;

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .create_table(
                Table::create()
                    .table(ContentBlocks::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(ContentBlocks::Id)
                            .uuid()
                            .not_null()
                            .primary_key(),
                    )
                    .col(
                        ColumnDef::new(ContentBlocks::Slug)
                            .string()
                            .not_null()
                            .unique_key(),
                    )
                    .col(
                        ColumnDef::new(ContentBlocks::ContentType)
                            .string()
                            .not_null(),
                    )
                    .col(ColumnDef::new(ContentBlocks::Title).string().not_null())
                    .col(ColumnDef::new(ContentBlocks::Content).text().not_null())
                    .col(
                        ColumnDef::new(ContentBlocks::CreatedAt)
                            .timestamp_with_time_zone()
                            .not_null(),
                    )
                    .col(
                        ColumnDef::new(ContentBlocks::UpdatedAt)
                            .timestamp_with_time_zone()
                            .not_null(),
                    )
                    .to_owned(),
            )
            .await
    }

    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .drop_table(Table::drop().table(ContentBlocks::Table).to_owned())
            .await
    }
}

#[derive(DeriveIden)]
enum ContentBlocks {
    Table,
    Id,
    Slug,
    ContentType,
    Title,
    Content,
    CreatedAt,
    UpdatedAt,
}
