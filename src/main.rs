use actix_web::{web, App, HttpServer, HttpResponse};
use tracing::{info, Level};
use tracing_subscriber::FmtSubscriber;
use migration::MigratorTrait;

mod config;
mod database;
mod error;
mod state;
mod routes;
mod controllers;
mod middleware;
mod models;
mod services;
mod crypto;
mod auth;

use state::AppState;

#[actix_web::main]
async fn main() -> std::io::Result<()> {
    // Initialize tracing
    let subscriber = FmtSubscriber::builder()
        .with_max_level(Level::INFO)
        .finish();
    tracing::subscriber::set_global_default(subscriber)
        .expect("setting default subscriber failed");

    info!("Starting Sentrix Backend Initialization...");

    // Initialize config (fails fast if env is not perfect)
    let config = config::Config::init();

    // Initialize Database
    let db = database::init_db(&config.database_url)
        .await
        .expect("Failed to initialize database connection");

    // Initialize Redis
    let redis = database::init_redis(&config.redis_url)
        .expect("Failed to initialize Redis connection pool");

    // Run Migrations automatically on startup!
    migration::Migrator::up(&db, None::<u32>)
        .await
        .expect("Failed to apply database migrations");

    let app_state = AppState {
        config: config.clone(),
        db,
        redis,
    };

    let bind_address = format!("{}:{}", config.server_host, config.server_port);
    info!("Starting server at http://{}", bind_address);

    HttpServer::new(move || {
        let cors = actix_cors::Cors::default()
            .allow_any_origin()
            .allow_any_method()
            .allow_any_header()
            .max_age(3600);

        App::new()
            .wrap(cors)
            .app_data(web::Data::new(app_state.clone()))
            .configure(routes::configure)
            .route("/health", web::get().to(|| async { HttpResponse::Ok().json(serde_json::json!({"status": "ok"})) }))
    })
    .bind(&bind_address)?
    .run()
    .await
}
