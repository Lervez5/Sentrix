use actix_web::middleware::DefaultHeaders;
use actix_web::{web, App, HttpResponse, HttpServer};
use migration::MigratorTrait;
use tracing::{info, Level};
use tracing_subscriber::FmtSubscriber;

mod auth;
mod config;
mod controllers;
mod cors;
mod crypto;
mod database;
mod dto;
mod error;
mod middleware;
mod models;
mod routes;
mod services;
mod state;

use services::bootstrap::ensure_bootstrap_admin;
use state::AppState;

#[actix_web::main]
async fn main() -> std::io::Result<()> {
    let subscriber = FmtSubscriber::builder()
        .with_max_level(Level::INFO)
        .finish();
    tracing::subscriber::set_global_default(subscriber).expect("setting default subscriber failed");

    info!("Starting Sentrix Backend Initialization...");

    let config = config::Config::init();

    let db = database::init_db(&config.database_url)
        .await
        .expect("Failed to initialize database connection");

    let redis = database::init_redis(&config.redis_url)
        .expect("Failed to initialize Redis connection pool");

    migration::Migrator::up(&db, None::<u32>)
        .await
        .expect("Failed to apply database migrations");

    if let Err(e) = ensure_bootstrap_admin(&db, &config).await {
        tracing::error!(error = %e, "bootstrap admin failed");
        std::process::exit(1);
    }

    let mailer = services::mailer::build_default_mailer_arc(&config.mailer);
    let auth_deps = controllers::auth_controller::AuthDeps { mailer };

    let app_state = AppState {
        config: config.clone(),
        db: db.clone(),
        redis,
    };

    let bind_address = format!("{}:{}", config.server_host, config.server_port);
    info!("Starting server at http://{}", bind_address);

    let allowed_origins = config.cors_allowed_origins.clone();
    let auth_deps_data = web::Data::new(auth_deps);

    HttpServer::new(move || {
        let cors = cors::build_cors(&allowed_origins);
        let security_headers = actix_web::middleware::DefaultHeaders::new()
            .add(("X-Content-Type-Options", "nosniff"))
            .add(("X-Frame-Options", "DENY"))
            .add(("Referrer-Policy", "no-referrer"))
            .add((
                "Permissions-Policy",
                "geolocation=(), microphone=(), camera=()",
            ));

        App::new()
            .wrap(security_headers)
            .wrap(cors)
            .app_data(web::Data::new(app_state.clone()))
            .app_data(auth_deps_data.clone())
            .configure(routes::configure)
            .route(
                "/health",
                web::get()
                    .to(|| async { HttpResponse::Ok().json(serde_json::json!({"status": "ok"})) }),
            )
    })
    .bind(&bind_address)?
    .run()
    .await
}
