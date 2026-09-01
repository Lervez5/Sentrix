use crate::controllers::auth_controller;
use crate::controllers::{
    content_controller, environment_controller, key_controller, project_controller,
    stats_controller, user_controller,
};
use crate::middleware::jwt_auth::JwtAuth;
use crate::middleware::rate_limit::{KeyKind, RateLimitPolicy, RateLimiter};
use crate::state::AppState;
use actix_web::web;

pub fn configure(cfg: &mut web::ServiceConfig) {
    cfg.service(
        web::scope("/api")
            .service(
                web::scope("/content")
                    .route("/{type}", web::get().to(content_controller::list_content))
                    .route(
                        "/{type}/{slug}",
                        web::get().to(content_controller::get_content),
                    ),
            )
            .service(
                web::scope("/auth")
                    .wrap(RateLimiter {
                        policy: RateLimitPolicy::from_env("auth", 30, 60),
                        key_kind: KeyKind::IpAndRoute,
                    })
                    .route("/register", web::post().to(auth_controller::register))
                    .route("/login", web::post().to(auth_controller::login))
                    .route("/refresh", web::post().to(auth_controller::refresh))
                    .route("/logout", web::post().to(auth_controller::logout))
                    .route(
                        "/verify-email",
                        web::post().to(auth_controller::verify_email),
                    )
                    .route(
                        "/resend-verification",
                        web::post().to(auth_controller::resend_verification),
                    )
                    .route(
                        "/forgot-password",
                        web::post().to(auth_controller::forgot_password),
                    )
                    .route(
                        "/reset-password",
                        web::post().to(auth_controller::reset_password),
                    ),
            )
            .service(
                web::scope("")
                    .wrap(JwtAuth)
                    .wrap(RateLimiter {
                        policy: RateLimitPolicy::from_env("api", 600, 60),
                        key_kind: KeyKind::Ip,
                    })
                    .route("/profile", web::get().to(user_controller::get_profile))
                    .route(
                        "/profile/audit-log",
                        web::get().to(user_controller::my_audit_log),
                    )
                    .route(
                        "/change-password",
                        web::post().to(auth_controller::change_password),
                    )
                    .route("/sessions", web::get().to(auth_controller::list_sessions))
                    .route(
                        "/sessions/{id}",
                        web::delete().to(auth_controller::revoke_session),
                    )
                    .route("/stats", web::get().to(stats_controller::get_stats))
                    .service(
                        web::scope("/projects")
                            .route("", web::post().to(project_controller::create_project))
                            .route("", web::get().to(project_controller::get_projects))
                            .route("/{id}", web::get().to(project_controller::get_project))
                            .route(
                                "/{id}",
                                web::delete().to(project_controller::delete_project),
                            )
                            .service(
                                web::scope("/{project_id}/environments")
                                    .route(
                                        "",
                                        web::post().to(environment_controller::create_environment),
                                    )
                                    .route(
                                        "",
                                        web::get().to(environment_controller::get_environments),
                                    ),
                            )
                            .service(
                                web::scope("/{project_id}/keys")
                                    .route("", web::post().to(key_controller::store_key))
                                    .route("", web::get().to(key_controller::get_keys))
                                    .route(
                                        "/decrypted",
                                        web::get().to(key_controller::get_decrypted_keys),
                                    ),
                            ),
                    )
                    .service(
                        web::scope("/environments")
                            .route(
                                "/{id}",
                                web::get().to(environment_controller::get_environment),
                            )
                            .route(
                                "/{id}",
                                web::delete().to(environment_controller::delete_environment),
                            ),
                    )
                    .service(
                        web::scope("/keys")
                            .route("/{id}", web::get().to(key_controller::decrypt_key))
                            .route("/{id}", web::patch().to(key_controller::update_key))
                            .route("/{id}", web::delete().to(key_controller::delete_key)),
                    )
                    .service(
                        web::scope("/content")
                            .route("", web::post().to(content_controller::create_content))
                            .route("/{id}", web::put().to(content_controller::update_content))
                            .route(
                                "/{id}",
                                web::delete().to(content_controller::delete_content),
                            ),
                    ),
            ),
    );
}

// Helper for `web::Data<AuthDeps>` registration in main.rs.
pub fn _force_link(_: &AppState) {}
