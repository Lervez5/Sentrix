use actix_cors::Cors;
use actix_web::http::header;
use tracing::info;

pub fn build_cors(allowed_origins: &[String]) -> Cors {
    let mut cors = Cors::default()
        .allow_any_header()
        .allowed_methods(vec!["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"])
        .expose_headers(vec![
            header::RETRY_AFTER.as_str(),
            "X-RateLimit-Limit",
            "X-RateLimit-Remaining",
            "X-RateLimit-Reset",
        ])
        .max_age(3600)
        .supports_credentials();

    if allowed_origins.is_empty() {
        // No origins configured — default to the local dev dashboard so the
        // prebuilt dev flow works out of the box. Production refuses empty
        // lists in config validation.
        for origin in ["http://127.0.0.1:3000", "http://localhost:3000"] {
            info!("CORS: allowing default dev origin {}", origin);
            cors = cors.allowed_origin(origin);
        }
    } else if allowed_origins.iter().any(|o| o == "*") {
        // Only used in development; production refuses this in config validation.
        cors = cors.allow_any_origin().supports_credentials();
    } else {
        for origin in allowed_origins {
            info!("CORS: allowing origin {}", origin);
            cors = cors.allowed_origin(origin);
        }
    }

    cors
}
