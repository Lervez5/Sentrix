use deadpool_redis::Pool as RedisPool;
use sea_orm::DatabaseConnection;
use crate::config::Config;

#[derive(Clone)]
pub struct AppState {
    pub config: Config,
    pub db: DatabaseConnection,
    pub redis: RedisPool,
}
