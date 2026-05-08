use sea_orm_migration::prelude::*;

#[derive(Iden)]
pub enum Key {
    #[iden = "keys"]
    Table,
    Id,
    UserId,
    Name,
    EncryptedValue,
    Nonce,
    CreatedAt,
    UpdatedAt,
}

#[derive(Iden)]
enum User {
    #[iden = "users"]
    Table,
    Id,
}

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .create_table(
                Table::create()
                    .table(Key::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(Key::Id)
                            .uuid()
                            .not_null()
                            .primary_key(),
                    )
                    .col(ColumnDef::new(Key::UserId).uuid().not_null())
                    .col(ColumnDef::new(Key::Name).string().not_null())
                    .col(ColumnDef::new(Key::EncryptedValue).text().not_null())
                    .col(ColumnDef::new(Key::Nonce).string().not_null())
                    .col(
                        ColumnDef::new(Key::CreatedAt)
                            .timestamp_with_time_zone()
                            .not_null()
                            .default(Expr::current_timestamp()),
                    )
                    .col(
                        ColumnDef::new(Key::UpdatedAt)
                            .timestamp_with_time_zone()
                            .not_null()
                            .default(Expr::current_timestamp()),
                    )
                    .foreign_key(
                        ForeignKey::create()
                            .name("fk-key-user_id")
                            .from(Key::Table, Key::UserId)
                            .to(User::Table, User::Id)
                            .on_delete(ForeignKeyAction::Cascade),
                    )
                    .to_owned(),
            )
            .await
    }

    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .drop_table(Table::drop().table(Key::Table).to_owned())
            .await
    }
}
