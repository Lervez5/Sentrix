use crate::error::AppError;
use deadpool_redis::{Config as RedisConfig, Pool as RedisPool, Runtime};
use sea_orm::{ConnectOptions, Database, DatabaseConnection};
use std::time::Duration;
use tracing::info;

pub async fn init_db(database_url: &str) -> Result<DatabaseConnection, sea_orm::DbErr> {
    let mut opt = ConnectOptions::new(database_url.to_owned());
    opt.max_connections(100)
        .min_connections(5)
        .connect_timeout(Duration::from_secs(8))
        .acquire_timeout(Duration::from_secs(8))
        .idle_timeout(Duration::from_secs(8))
        .max_lifetime(Duration::from_secs(8))
        .sqlx_logging(true)
        .sqlx_logging_level(tracing::log::LevelFilter::Info);

    let db = Database::connect(opt).await?;
    info!("Successfully connected to PostgreSQL");
    Ok(db)
}

pub fn init_redis(redis_url: &str) -> Result<RedisPool, AppError> {
    let cfg = RedisConfig::from_url(redis_url);
    let pool = cfg
        .create_pool(Some(Runtime::Tokio1))
        .map_err(|e| AppError::RedisPoolError(e.to_string()))?;
    info!("Successfully created Redis connection pool");
    Ok(pool)
}
