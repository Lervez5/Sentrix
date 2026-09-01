pub use sea_orm_migration::prelude::*;

mod m20240101_000001_create_users_table;
mod m20240101_000002_create_keys_table;
mod m20240101_000003_create_content_blocks_table;
mod m20240101_000004_create_projects_table;
mod m20240101_000005_create_environments_table;
mod m20260831_000006_auth_hardening;

/// Shared iden aliases used by newer migrations so column names stay consistent
/// with the originals while we extend the schema forward-only.
pub mod iden_aliases {
    use sea_orm_migration::prelude::Iden;

    #[derive(Iden)]
    pub enum User {
        #[iden = "users"]
        Table,
        Id,
        #[allow(dead_code)]
        Username,
        #[allow(dead_code)]
        Email,
        #[allow(dead_code)]
        PasswordHash,
        #[allow(dead_code)]
        Role,
        #[allow(dead_code)]
        CreatedAt,
        #[allow(dead_code)]
        UpdatedAt,
        EmailVerifiedAt,
        IsActive,
        FailedLoginAttempts,
        LockedUntil,
        LastLoginAt,
        LastLoginIp,
        PasswordChangedAt,
    }

    #[derive(Iden)]
    pub enum Key {
        #[iden = "keys"]
        Table,
        ProjectId,
        EnvironmentId,
    }

    #[derive(Iden)]
    pub enum PasswordResetToken {
        #[iden = "password_reset_tokens"]
        Table,
        Id,
        UserId,
        TokenHash,
        ExpiresAt,
        UsedAt,
        CreatedIp,
        CreatedAt,
    }

    #[derive(Iden)]
    pub enum EmailVerificationToken {
        #[iden = "email_verification_tokens"]
        Table,
        Id,
        UserId,
        TokenHash,
        ExpiresAt,
        ConsumedAt,
        CreatedAt,
    }

    #[derive(Iden)]
    pub enum RefreshToken {
        #[iden = "refresh_tokens"]
        Table,
        Id,
        UserId,
        TokenHash,
        FamilyId,
        UserAgent,
        Ip,
        IssuedAt,
        ExpiresAt,
        RevokedAt,
        ReplacedById,
    }

    #[derive(Iden)]
    pub enum AuthEvent {
        #[iden = "auth_events"]
        Table,
        Id,
        UserId,
        Event,
        Ip,
        UserAgent,
        Meta,
        CreatedAt,
    }
}

pub struct Migrator;

#[async_trait::async_trait]
impl MigratorTrait for Migrator {
    fn migrations() -> Vec<Box<dyn MigrationTrait>> {
        vec![
            Box::new(m20240101_000001_create_users_table::Migration),
            Box::new(m20240101_000002_create_keys_table::Migration),
            Box::new(m20240101_000003_create_content_blocks_table::Migration),
            Box::new(m20240101_000004_create_projects_table::Migration),
            Box::new(m20240101_000005_create_environments_table::Migration),
            Box::new(m20260831_000006_auth_hardening::Migration),
        ]
    }
}
