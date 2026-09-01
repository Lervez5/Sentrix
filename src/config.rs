use serde::Deserialize;
use std::env;
use std::time::Duration;

#[derive(Debug, Clone, Deserialize)]
pub struct Config {
    pub server_host: String,
    pub server_port: u16,
    pub database_url: String,
    pub redis_url: String,
    pub jwt_secret: String,
    pub jwt_expires_in: Duration,
    pub refresh_expires_in: Duration,
    pub master_key: String,
    pub cors_allowed_origins: Vec<String>,
    pub env_kind: EnvKind,
    pub web_app_url: String,
    pub mailer: MailerConfig,
    pub bootstrap_admin_email: Option<String>,
    pub bootstrap_admin_password: Option<String>,
    pub iss: String,
    pub aud: String,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum EnvKind {
    Development,
    Production,
}

#[derive(Debug, Clone, Deserialize)]
pub struct MailerConfig {
    pub from: String,
    /// If true, emails are written to ./tmp/mail/<timestamp>-<to>.eml instead
    /// of being sent. This is the safe default for development.
    pub capture_locally: bool,
}

fn parse_duration(s: &str, default: Duration) -> Duration {
    let s = s.trim();
    if let Some(rest) = s.strip_suffix("ms") {
        rest.parse::<u64>()
            .map(Duration::from_millis)
            .unwrap_or(default)
    } else if let Some(rest) = s.strip_suffix('s') {
        rest.parse::<u64>()
            .map(Duration::from_secs)
            .unwrap_or(default)
    } else if let Some(rest) = s.strip_suffix('m') {
        rest.parse::<u64>()
            .map(|m| Duration::from_secs(m * 60))
            .unwrap_or(default)
    } else if let Some(rest) = s.strip_suffix('h') {
        rest.parse::<u64>()
            .map(|h| Duration::from_secs(h * 3600))
            .unwrap_or(default)
    } else if let Some(rest) = s.strip_suffix('d') {
        rest.parse::<u64>()
            .map(|d| Duration::from_secs(d * 86400))
            .unwrap_or(default)
    } else {
        s.parse::<u64>().map(Duration::from_secs).unwrap_or(default)
    }
}

fn is_placeholder(value: &str) -> bool {
    let v = value.to_ascii_lowercase();
    v.contains("replace")
        || v.contains("changeme")
        || v.contains("change_me")
        || v.contains("your_")
        || v.contains("todo")
        || v.contains("placeholder")
        || v.contains("example")
        || v.contains("xxxxxxxx")
        || v.contains("aaaaaaaa")
        || v.contains("super_secret")
}

impl Config {
    pub fn init() -> Self {
        dotenvy::dotenv().ok();

        let env_kind = match env::var("APP_ENV")
            .unwrap_or_else(|_| "development".into())
            .to_ascii_lowercase()
            .as_str()
        {
            "prod" | "production" => EnvKind::Production,
            _ => EnvKind::Development,
        };
        let is_prod = env_kind == EnvKind::Production;

        let server_host = env::var("SERVER_HOST").unwrap_or_else(|_| "127.0.0.1".to_string());
        let server_port = env::var("SERVER_PORT")
            .unwrap_or_else(|_| "8080".to_string())
            .parse::<u16>()
            .expect("SERVER_PORT must be a valid u16");

        let database_url = env::var("DATABASE_URL").expect("DATABASE_URL must be set");
        let redis_url = env::var("REDIS_URL").expect("REDIS_URL must be set");

        let jwt_secret = env::var("JWT_SECRET").expect("JWT_SECRET must be set");
        if is_prod {
            assert!(
                jwt_secret.len() >= 64,
                "JWT_SECRET must be at least 64 bytes of high-entropy material in production (use `openssl rand -hex 64`)"
            );
            assert!(
                !is_placeholder(&jwt_secret),
                "JWT_SECRET is a placeholder; set a real secret in production"
            );
        } else {
            if jwt_secret.len() < 32 {
                panic!("JWT_SECRET must be at least 32 bytes");
            }
            if is_placeholder(&jwt_secret) {
                eprintln!(
                    "warning: JWT_SECRET looks like a placeholder. Development is allowed but production is not."
                );
            }
        }

        let jwt_expires_in_raw = env::var("JWT_EXPIRES_IN").unwrap_or_else(|_| "15m".into());
        let jwt_expires_in = parse_duration(&jwt_expires_in_raw, Duration::from_secs(60 * 15));
        let refresh_expires_in = parse_duration(
            &env::var("REFRESH_EXPIRES_IN").unwrap_or_else(|_| "7d".into()),
            Duration::from_secs(60 * 60 * 24 * 7),
        );

        let master_key = env::var("MASTER_KEY").expect("MASTER_KEY must be set");
        if master_key.as_bytes().len() < 32 {
            panic!("MASTER_KEY must be at least 32 bytes (use `openssl rand -hex 16`)");
        }
        if is_prod && is_placeholder(&master_key) {
            panic!("MASTER_KEY is a placeholder; set a real key in production");
        }

        let cors_allowed_origins = env::var("CORS_ALLOWED_ORIGINS")
            .unwrap_or_else(|_| {
                if is_prod {
                    String::new()
                } else {
                    "http://127.0.0.1:3000,http://localhost:3000".to_string()
                }
            })
            .split(',')
            .map(|s| s.trim().to_string())
            .filter(|s| !s.is_empty())
            .collect::<Vec<_>>();

        if is_prod && cors_allowed_origins.is_empty() {
            panic!("CORS_ALLOWED_ORIGINS must be set in production (comma-separated)");
        }
        if !is_prod && cors_allowed_origins.iter().any(|o| o == "*") {
            panic!("CORS_ALLOWED_ORIGINS must not be '*'");
        }

        let web_app_url =
            env::var("WEB_APP_URL").unwrap_or_else(|_| "http://127.0.0.1:3000".to_string());

        let mailer = MailerConfig {
            from: env::var("MAIL_FROM").unwrap_or_else(|_| "no-reply@sentrix.local".into()),
            capture_locally: env::var("MAIL_CAPTURE_LOCALLY")
                .map(|v| v == "1" || v.eq_ignore_ascii_case("true"))
                .unwrap_or(!is_prod),
        };

        let bootstrap_admin_email = env::var("BOOTSTRAP_ADMIN_EMAIL")
            .ok()
            .filter(|s| !s.is_empty());
        let bootstrap_admin_password = env::var("BOOTSTRAP_ADMIN_PASSWORD")
            .ok()
            .filter(|s| !s.is_empty());

        let iss = env::var("JWT_ISSUER").unwrap_or_else(|_| "sentrix-api".into());
        let aud = env::var("JWT_AUDIENCE").unwrap_or_else(|_| "sentrix-web".into());

        Self {
            server_host,
            server_port,
            database_url,
            redis_url,
            jwt_secret,
            jwt_expires_in,
            refresh_expires_in,
            master_key,
            cors_allowed_origins,
            env_kind,
            web_app_url,
            mailer,
            bootstrap_admin_email,
            bootstrap_admin_password,
            iss,
            aud,
        }
    }
}
