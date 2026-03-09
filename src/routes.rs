use actix_web::web;
use crate::controllers::{auth_controller, key_controller, user_controller};
use crate::middleware::{jwt_auth::JwtAuth, rate_limit::RateLimiter};

pub fn configure(cfg: &mut web::ServiceConfig) {
    cfg.service(
        web::scope("/api")
            // Public routes with rate limiting
            .service(
                web::scope("/auth")
                    .wrap(RateLimiter { limit: 5, period: 60 }) // Strict for login/register
                    .route("/register", web::post().to(auth_controller::register))
                    .route("/login", web::post().to(auth_controller::login))
            )
            // Protected routes
            .service(
                web::scope("")
                    .wrap(JwtAuth)
                    .wrap(RateLimiter { limit: 100, period: 60 }) // More relaxed for standard API usage
                    .route("/profile", web::get().to(user_controller::get_profile))
                    .service(
                        web::scope("/keys")
                            .route("", web::post().to(key_controller::store_key))
                            .route("", web::get().to(key_controller::get_keys))
                            .route("/{id}", web::get().to(key_controller::decrypt_key))
                    )
            )
    );
}
