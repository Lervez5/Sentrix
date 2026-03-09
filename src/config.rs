use serde::Deserialize;

#[derive(Debug, Clone, Deserialize)]
pub struct Config {
    pub server_host: String,
    pub server_port: u16,
    pub database_url: String,
    pub redis_url: String,
    pub jwt_secret: String,
    pub jwt_expires_in: String,
    pub master_key: String,
}

impl Config {
    pub fn init() -> Self {
        dotenvy::dotenv().ok();
        
        // This fails fast to ensure strict `.env` requirements.
        let server_host = std::env::var("SERVER_HOST").unwrap_or_else(|_| "127.0.0.1".to_string());
        let server_port = std::env::var("SERVER_PORT")
            .unwrap_or_else(|_| "8080".to_string())
            .parse::<u16>()
            .expect("SERVER_PORT must be a valid u16");
        
        let database_url = std::env::var("DATABASE_URL").expect("DATABASE_URL must be set for max security and connectivity");
        let redis_url = std::env::var("REDIS_URL").expect("REDIS_URL must be set");
        let jwt_secret = std::env::var("JWT_SECRET").expect("JWT_SECRET must be securely set in environment variables");
        let jwt_expires_in = std::env::var("JWT_EXPIRES_IN").unwrap_or_else(|_| "60m".to_string());

        let master_key = std::env::var("MASTER_KEY").expect("MASTER_KEY must be set for data encryption (32 chars)");

        Self {
            server_host,
            server_port,
            database_url,
            redis_url,
            jwt_secret,
            jwt_expires_in,
            master_key,
        }
    }
}
