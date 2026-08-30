use actix_web::web;
use crate::controllers::{auth_controller, key_controller, user_controller, content_controller, project_controller, environment_controller, stats_controller};
use crate::middleware::{jwt_auth::JwtAuth, rate_limit::RateLimiter};

pub fn configure(cfg: &mut web::ServiceConfig) {
    cfg.service(
        web::scope("/api")
            // Public routes with rate limiting
            .service(
                web::scope("/content")
                    .route("/{type}", web::get().to(content_controller::list_content))
                    .route("/{type}/{slug}", web::get().to(content_controller::get_content))
            )
            .service(
                web::scope("/auth")
                    .wrap(RateLimiter { limit: 100, period: 60 }) // Relaxed for developer testing
                    .route("/register", web::post().to(auth_controller::register))
                    .route("/login", web::post().to(auth_controller::login))
            )
            // Protected routes
            .service(
                web::scope("")
                    .wrap(JwtAuth)
                    .wrap(RateLimiter { limit: 100, period: 60 }) // More relaxed for standard API usage
                    .route("/profile", web::get().to(user_controller::get_profile))
                    .route("/stats", web::get().to(stats_controller::get_stats))
                    .service(
                        web::scope("/projects")
                            .route("", web::post().to(project_controller::create_project))
                            .route("", web::get().to(project_controller::get_projects))
                            .route("/{id}", web::get().to(project_controller::get_project))
                            .route("/{id}", web::delete().to(project_controller::delete_project))
                            .service(
                                web::scope("/{project_id}/environments")
                                    .route("", web::post().to(environment_controller::create_environment))
                                    .route("", web::get().to(environment_controller::get_environments))
                            )
                            .service(
                                web::scope("/{project_id}/keys")
                                    .route("", web::post().to(key_controller::store_key))
                                    .route("", web::get().to(key_controller::get_keys))
                                    .route("/decrypted", web::get().to(key_controller::get_decrypted_keys))
                            )
                    )
                    .service(
                        web::scope("/environments")
                            .route("/{id}", web::get().to(environment_controller::get_environment))
                            .route("/{id}", web::delete().to(environment_controller::delete_environment))
                    )
                    .service(
                        web::scope("/keys")
                            .route("/{id}", web::get().to(key_controller::decrypt_key))
                            .route("/{id}", web::patch().to(key_controller::update_key))
                            .route("/{id}", web::delete().to(key_controller::delete_key))
                    )
                    .service(
                        web::scope("/content")
                            .route("", web::post().to(content_controller::create_content))
                            // note: put/delete assume we pass the UUID
                            .route("/{id}", web::put().to(content_controller::update_content))
                            .route("/{id}", web::delete().to(content_controller::delete_content))
                    )
            )
    );
}
