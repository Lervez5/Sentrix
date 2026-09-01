use crate::models::user::Model as UserModel;
use serde::Serialize;

#[derive(Debug, Serialize, Clone)]
pub struct UserResponse {
    pub id: uuid::Uuid,
    pub username: String,
    pub email: String,
    pub role: String,
    pub email_verified: bool,
    pub created_at: chrono::DateTime<chrono::Utc>,
    pub last_login_at: Option<chrono::DateTime<chrono::Utc>>,
}

impl From<UserModel> for UserResponse {
    fn from(m: UserModel) -> Self {
        Self {
            id: m.id,
            username: m.username,
            email: m.email,
            role: m.role,
            email_verified: m.email_verified_at.is_some(),
            created_at: m.created_at.with_timezone(&chrono::Utc),
            last_login_at: m.last_login_at.map(|t| t.with_timezone(&chrono::Utc)),
        }
    }
}

#[derive(Debug, Serialize, Clone)]
pub struct AuthSuccessResponse {
    pub access_token: String,
    pub token_type: &'static str,
    pub expires_in: u64,
    pub user: UserResponse,
}
