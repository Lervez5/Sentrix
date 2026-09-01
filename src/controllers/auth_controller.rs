use crate::auth::jwt::Claims;
use crate::dto::user::{AuthSuccessResponse, UserResponse};
use crate::error::AppError;
use crate::middleware::role::AuthUser;
use crate::services::audit_service::AuditService;
use crate::services::email_verification_service::EmailVerificationService;
use crate::services::mailer::EmailSender;
use crate::services::password_reset_service::PasswordResetService;
use crate::services::refresh_token_service::RefreshTokenService;
use crate::services::token;
use crate::services::user_service::UserService;
use crate::state::AppState;
use actix_web::http::header;
use actix_web::http::header::{HeaderName, HeaderValue};
use actix_web::{web, HttpMessage, HttpRequest, HttpResponse};
use serde::{Deserialize, Serialize};
use std::sync::Arc;
use validator::Validate;

const REFRESH_COOKIE: &str = "sentrix_refresh";

fn refresh_cookie(state: &crate::config::Config, raw: &str, expires_in: u64) -> String {
    // HttpOnly + SameSite=Strict; Secure only in production.
    let secure = if state.env_kind == crate::config::EnvKind::Production {
        "; Secure"
    } else {
        ""
    };
    format!(
        "{name}={value}; Path=/; HttpOnly; SameSite=Strict{secure}; Max-Age={max_age}",
        name = REFRESH_COOKIE,
        value = raw,
        max_age = expires_in,
        secure = secure
    )
}

fn clear_refresh_cookie(state: &crate::config::Config) -> String {
    let secure = if state.env_kind == crate::config::EnvKind::Production {
        "; Secure"
    } else {
        ""
    };
    format!(
        "{name}=; Path=/; HttpOnly; SameSite=Strict{secure}; Max-Age=0",
        name = REFRESH_COOKIE,
        secure = secure
    )
}

fn read_refresh_cookie(req: &HttpRequest) -> Option<String> {
    req.cookie(REFRESH_COOKIE).map(|c| c.value().to_string())
}

fn ip_from_req(req: &HttpRequest) -> Option<String> {
    req.connection_info()
        .realip_remote_addr()
        .map(|s| s.to_string())
}

fn ua_from_req(req: &HttpRequest) -> Option<String> {
    req.headers()
        .get("User-Agent")
        .and_then(|h| h.to_str().ok())
        .map(|s| s.to_string())
}

#[derive(Deserialize, Validate)]
pub struct RegisterRequest {
    #[validate(length(min = 3, max = 50))]
    pub username: String,
    #[validate(email)]
    pub email: String,
    #[validate(length(min = 12, max = 128))]
    pub password: String,
}

#[derive(Deserialize, Validate)]
pub struct LoginRequest {
    #[validate(length(min = 1, max = 254))]
    pub identifier: String,
    pub password: String,
}

#[derive(Deserialize)]
pub struct ForgotPasswordRequest {
    #[serde(default)]
    pub email: Option<String>,
}

#[derive(Deserialize, Validate)]
pub struct ResetPasswordRequest {
    pub token: String,
    #[validate(length(min = 12, max = 128))]
    pub new_password: String,
}

#[derive(Deserialize, Validate)]
pub struct ChangePasswordRequest {
    pub current_password: String,
    #[validate(length(min = 12, max = 128))]
    pub new_password: String,
}

#[derive(Deserialize)]
pub struct VerifyEmailRequest {
    pub token: String,
}

#[derive(Deserialize)]
pub struct RefreshRequest {
    /// Optional plaintext refresh token in the body. Cookie is preferred.
    pub refresh_token: Option<String>,
}

#[derive(Deserialize)]
pub struct LogoutRequest {
    pub refresh_token: Option<String>,
}

pub struct AuthDeps {
    pub mailer: Arc<dyn EmailSender>,
}

pub async fn register(
    req: HttpRequest,
    state: web::Data<AppState>,
    body: web::Json<RegisterRequest>,
    mailer: web::Data<AuthDeps>,
) -> Result<HttpResponse, AppError> {
    body.validate()
        .map_err(|e| AppError::BadRequest(e.to_string()))?;

    let user = UserService::register(
        &state.db,
        body.username.clone(),
        body.email.clone(),
        body.password.clone(),
    )
    .await?;

    AuditService::record(
        &state.db,
        Some(user.id),
        "register",
        ip_from_req(&req).as_deref(),
        ua_from_req(&req).as_deref(),
        None,
    )
    .await
    .ok();

    // Best-effort: send verification email. Do not fail the response if the
    // mailer is misconfigured.
    if let Err(e) = EmailVerificationService::create_and_send(
        &state.db,
        &state.config,
        &mailer.mailer,
        user.id,
        &user.email,
    )
    .await
    {
        tracing::warn!("verification email failed for {}: {}", user.email, e);
    } else {
        AuditService::record(
            &state.db,
            Some(user.id),
            "register_verification_sent",
            ip_from_req(&req).as_deref(),
            ua_from_req(&req).as_deref(),
            None,
        )
        .await
        .ok();
    }

    Ok(HttpResponse::Created().json(UserResponse::from(user)))
}

pub async fn login(
    req: HttpRequest,
    state: web::Data<AppState>,
    body: web::Json<LoginRequest>,
) -> Result<HttpResponse, AppError> {
    body.validate()
        .map_err(|e| AppError::BadRequest(e.to_string()))?;

    let ip = ip_from_req(&req);
    let ua = ua_from_req(&req);

    let outcome = match UserService::login(
        &state.db,
        &state.config,
        &body.identifier,
        &body.password,
        ip.as_deref(),
    )
    .await
    {
        Ok(o) => o,
        Err(e) => {
            // Audit best-effort
            let user = UserService::find_by_identifier(&state.db, &body.identifier)
                .await
                .ok()
                .flatten();
            AuditService::record(
                &state.db,
                user.as_ref().map(|u| u.id),
                "login_failure",
                ip.as_deref(),
                ua.as_deref(),
                None,
            )
            .await
            .ok();
            return Err(e);
        }
    };

    AuditService::record(
        &state.db,
        Some(outcome.user.id),
        "login_success",
        ip.as_deref(),
        ua.as_deref(),
        None,
    )
    .await
    .ok();

    let (raw_refresh, _refresh) = RefreshTokenService::issue(
        &state.db,
        &state.config,
        outcome.user.id,
        ua.as_deref(),
        ip.as_deref(),
    )
    .await?;

    let cookie = refresh_cookie(
        &state.config,
        &raw_refresh,
        state.config.refresh_expires_in.as_secs(),
    );

    let resp = AuthSuccessResponse {
        access_token: outcome.token.access_token,
        token_type: "Bearer",
        expires_in: outcome.token.access_expires_in.as_secs(),
        user: outcome.user.into(),
    };
    Ok(HttpResponse::Ok()
        .insert_header((header::SET_COOKIE, cookie))
        .json(resp))
}

pub async fn refresh(
    req: HttpRequest,
    state: web::Data<AppState>,
    body: Option<web::Json<RefreshRequest>>,
) -> Result<HttpResponse, AppError> {
    let presented_raw = body
        .as_ref()
        .and_then(|b| b.refresh_token.clone())
        .or_else(|| read_refresh_cookie(&req))
        .ok_or_else(|| AppError::Unauthorized("Missing refresh token".into()))?;

    token::parse_token(&presented_raw).map_err(|e| AppError::BadRequest(e.to_string()))?;

    let row = RefreshTokenService::find_active(&state.db, &presented_raw)
        .await?
        .ok_or_else(|| AppError::Unauthorized("Invalid or expired refresh token".into()))?;

    let (new_raw, new_row) = RefreshTokenService::rotate(
        &state.db,
        &state.config,
        row,
        ua_from_req(&req).as_deref(),
        ip_from_req(&req).as_deref(),
    )
    .await?;

    let user = UserService::find_by_id(&state.db, new_row.user_id).await?;

    let token = crate::auth::jwt::create_access_token(user.id, &user.role, &state.config)?;

    AuditService::record(
        &state.db,
        Some(user.id),
        "refresh",
        ip_from_req(&req).as_deref(),
        ua_from_req(&req).as_deref(),
        None,
    )
    .await
    .ok();

    let cookie = refresh_cookie(
        &state.config,
        &new_raw,
        state.config.refresh_expires_in.as_secs(),
    );

    let resp = AuthSuccessResponse {
        access_token: token.access_token,
        token_type: "Bearer",
        expires_in: token.access_expires_in.as_secs(),
        user: user.into(),
    };
    Ok(HttpResponse::Ok()
        .insert_header((header::SET_COOKIE, cookie))
        .json(resp))
}

pub async fn logout(
    req: HttpRequest,
    state: web::Data<AppState>,
    body: Option<web::Json<LogoutRequest>>,
) -> Result<HttpResponse, AppError> {
    let presented_raw = body
        .as_ref()
        .and_then(|b| b.refresh_token.clone())
        .or_else(|| read_refresh_cookie(&req));

    let user_id = if let Some(raw) = presented_raw {
        let hash = token::hash_token(&raw);
        use crate::models::refresh_token::{Column as RefreshTokenColumn, Entity as RefreshToken};
        use sea_orm::{ColumnTrait, EntityTrait, QueryFilter};
        if let Some(row) = RefreshToken::find()
            .filter(RefreshTokenColumn::TokenHash.eq(hash))
            .one(&state.db)
            .await?
        {
            RefreshTokenService::revoke(&state.db, row.id).await.ok();
            Some(row.user_id)
        } else {
            None
        }
    } else {
        None
    };

    if let Some(uid) = user_id {
        AuditService::record(
            &state.db,
            Some(uid),
            "logout",
            ip_from_req(&req).as_deref(),
            ua_from_req(&req).as_deref(),
            None,
        )
        .await
        .ok();
    }

    Ok(HttpResponse::NoContent()
        .insert_header((header::SET_COOKIE, clear_refresh_cookie(&state.config)))
        .finish())
}

pub async fn verify_email(
    req: HttpRequest,
    state: web::Data<AppState>,
    body: web::Json<VerifyEmailRequest>,
) -> Result<HttpResponse, AppError> {
    token::parse_token(&body.token).map_err(|e| AppError::BadRequest(e.to_string()))?;
    let user_id = EmailVerificationService::consume(&state.db, &body.token).await?;
    UserService::mark_email_verified(&state.db, user_id).await?;
    AuditService::record(
        &state.db,
        Some(user_id),
        "email_verified",
        ip_from_req(&req).as_deref(),
        ua_from_req(&req).as_deref(),
        None,
    )
    .await
    .ok();
    Ok(HttpResponse::NoContent().finish())
}

pub async fn resend_verification(
    req: HttpRequest,
    state: web::Data<AppState>,
    body: web::Json<ForgotPasswordRequest>,
    mailer: web::Data<AuthDeps>,
) -> Result<HttpResponse, AppError> {
    // Use the same body shape for simplicity; treat it as "identify the user".
    if let Some(email) = body.email.as_deref() {
        if let Some(user) = UserService::find_by_identifier(&state.db, email).await? {
            if user.email_verified_at.is_none() {
                let _ = EmailVerificationService::create_and_send(
                    &state.db,
                    &state.config,
                    &mailer.mailer,
                    user.id,
                    &user.email,
                )
                .await;
                AuditService::record(
                    &state.db,
                    Some(user.id),
                    "register_verification_sent",
                    ip_from_req(&req).as_deref(),
                    ua_from_req(&req).as_deref(),
                    None,
                )
                .await
                .ok();
            }
        }
    }
    // Always 200 — do not leak whether the user exists.
    Ok(HttpResponse::Ok().json(serde_json::json!({ "ok": true })))
}

pub async fn forgot_password(
    req: HttpRequest,
    state: web::Data<AppState>,
    body: web::Json<ForgotPasswordRequest>,
    mailer: web::Data<AuthDeps>,
) -> Result<HttpResponse, AppError> {
    if let Some(identifier) = body.email.as_deref() {
        if let Some(user) = UserService::find_by_identifier(&state.db, identifier).await? {
            let ip = ip_from_req(&req);
            let _ = PasswordResetService::request(
                &state.db,
                &state.config,
                &mailer.mailer,
                user.id,
                &user.email,
                ip.as_deref(),
            )
            .await;
            AuditService::record(
                &state.db,
                Some(user.id),
                "password_reset_requested",
                ip_from_req(&req).as_deref(),
                ua_from_req(&req).as_deref(),
                None,
            )
            .await
            .ok();
        }
    }
    // Always 200 — do not leak whether the email exists.
    Ok(HttpResponse::Ok().json(serde_json::json!({ "ok": true })))
}

pub async fn reset_password(
    req: HttpRequest,
    state: web::Data<AppState>,
    body: web::Json<ResetPasswordRequest>,
) -> Result<HttpResponse, AppError> {
    body.validate()
        .map_err(|e| AppError::BadRequest(e.to_string()))?;
    token::parse_token(&body.token).map_err(|e| AppError::BadRequest(e.to_string()))?;
    let user_id = PasswordResetService::consume(&state.db, &body.token).await?;
    let new_hash = crate::crypto::hashing::hash_password(&body.new_password)?;
    UserService::set_password_hash(&state.db, user_id, new_hash).await?;
    // Invalidate all sessions for this user.
    RefreshTokenService::revoke_all_for_user(&state.db, user_id).await?;
    AuditService::record(
        &state.db,
        Some(user_id),
        "password_reset_completed",
        ip_from_req(&req).as_deref(),
        ua_from_req(&req).as_deref(),
        None,
    )
    .await
    .ok();
    Ok(HttpResponse::NoContent().finish())
}

pub async fn change_password(
    auth: AuthUser,
    state: web::Data<AppState>,
    body: web::Json<ChangePasswordRequest>,
) -> Result<HttpResponse, AppError> {
    body.validate()
        .map_err(|e| AppError::BadRequest(e.to_string()))?;
    UserService::change_password(
        &state.db,
        auth.claims.sub,
        &body.current_password,
        &body.new_password,
    )
    .await?;
    // Invalidate all OTHER sessions (we can't distinguish "this one" without
    // a session id, so we revoke all and the client just logs in again).
    // In a future iteration we can plumb a refresh-token id through the
    // request and skip the current one.
    RefreshTokenService::revoke_all_for_user(&state.db, auth.claims.sub).await?;
    Ok(HttpResponse::NoContent().finish())
}

#[derive(Serialize)]
pub struct SessionView {
    pub id: uuid::Uuid,
    pub user_agent: Option<String>,
    pub ip: Option<String>,
    pub issued_at: chrono::DateTime<chrono::Utc>,
    pub expires_at: chrono::DateTime<chrono::Utc>,
}

pub async fn list_sessions(
    auth: AuthUser,
    state: web::Data<AppState>,
) -> Result<HttpResponse, AppError> {
    let sessions = RefreshTokenService::list_active_for_user(&state.db, auth.claims.sub).await?;
    let body: Vec<SessionView> = sessions
        .into_iter()
        .map(|s| SessionView {
            id: s.id,
            user_agent: s.user_agent,
            ip: s.ip,
            issued_at: s.issued_at.with_timezone(&chrono::Utc),
            expires_at: s.expires_at.with_timezone(&chrono::Utc),
        })
        .collect();
    Ok(HttpResponse::Ok().json(body))
}

pub async fn revoke_session(
    auth: AuthUser,
    state: web::Data<AppState>,
    path: web::Path<uuid::Uuid>,
) -> Result<HttpResponse, AppError> {
    let id = path.into_inner();
    // Only allow revoking your own sessions.
    use crate::models::refresh_token::{Column as RefreshTokenColumn, Entity as RefreshToken};
    use sea_orm::{ColumnTrait, EntityTrait, QueryFilter};
    let row = RefreshToken::find_by_id(id)
        .one(&state.db)
        .await?
        .ok_or_else(|| AppError::NotFound("Session not found".into()))?;
    if row.user_id != auth.claims.sub {
        return Err(AppError::Forbidden(
            "Cannot revoke another user's session".into(),
        ));
    }
    RefreshTokenService::revoke(&state.db, id).await?;
    Ok(HttpResponse::NoContent().finish())
}

// We re-export `Claims` for downstream consumers.
pub use crate::auth::jwt::Claims as AuthClaims;
