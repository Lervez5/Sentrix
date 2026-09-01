use crate::config::Config;
use deadpool_redis::Pool as RedisPool;
use sea_orm::DatabaseConnection;

#[derive(Clone)]
pub struct AppState {
    pub config: Config,
    pub db: DatabaseConnection,
    pub redis: RedisPool,
}
