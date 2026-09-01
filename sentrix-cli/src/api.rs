use reqwest::Client;
use serde::Deserialize;
use uuid::Uuid;

use crate::config::load_config;

#[derive(Deserialize, Debug)]
pub struct Environment {
    pub id: Uuid,
    pub name: String,
}

#[derive(Deserialize, Debug, Clone)]
pub struct DecryptedKey {
    pub id: Uuid,
    pub name: String,
    pub value: String,
    pub environment_id: Option<Uuid>,
}

pub struct ApiClient {
    client: Client,
    base_url: String,
}

impl ApiClient {
    pub fn new() -> Self {
        let base_url =
            std::env::var("SENTRIX_API_URL").unwrap_or_else(|_| "http://127.0.0.1:8080/api".into());
        Self {
            client: Client::new(),
            base_url,
        }
    }

    /// Login by email OR username. The server accepts either.
    pub async fn login(
        &self,
        identifier: &str,
        password: &str,
    ) -> Result<String, Box<dyn std::error::Error>> {
        let url = format!("{}/auth/login", self.base_url);
        let res = self
            .client
            .post(url)
            .json(&serde_json::json!({ "identifier": identifier, "password": password }))
            .send()
            .await?;

        if !res.status().is_success() {
            let msg = res
                .text()
                .await
                .unwrap_or_else(|_| "Invalid credentials".into());
            return Err(format!("Login failed: {}", msg).into());
        }

        let body: serde_json::Value = res.json().await?;
        let token = body
            .get("access_token")
            .and_then(|t| t.as_str())
            .ok_or("No token returned from server")?
            .to_string();
        Ok(token)
    }

    pub async fn get_environments(
        &self,
        project_id: &str,
    ) -> Result<Vec<Environment>, Box<dyn std::error::Error>> {
        let config = load_config();
        let token = config.token.ok_or("Not logged in. Use 'sentrix login'")?;

        let url = format!("{}/projects/{}/environments", self.base_url, project_id);
        let resp = self.client.get(url).bearer_auth(token).send().await?;

        if !resp.status().is_success() {
            return Err(format!("Failed to fetch environments: {}", resp.status()).into());
        }

        let envs: Vec<Environment> = resp.json().await?;
        Ok(envs)
    }

    pub async fn get_decrypted_keys(
        &self,
        project_id: &str,
        env_id: Option<Uuid>,
    ) -> Result<Vec<DecryptedKey>, Box<dyn std::error::Error>> {
        let config = load_config();
        let token = config.token.ok_or("Not logged in. Use 'sentrix login'")?;

        let mut url = format!("{}/projects/{}/keys/decrypted", self.base_url, project_id);
        if let Some(id) = env_id {
            url = format!("{}?env_id={}", url, id);
        }

        let resp = self.client.get(url).bearer_auth(token).send().await?;

        if !resp.status().is_success() {
            return Err(format!("Failed to fetch keys: {}", resp.status()).into());
        }

        let keys: Vec<DecryptedKey> = resp.json().await?;
        Ok(keys)
    }

    pub async fn delete_key(&self, key_id: Uuid) -> Result<(), Box<dyn std::error::Error>> {
        let config = load_config();
        let token = config.token.ok_or("Not logged in. Use 'sentrix login'")?;

        let url = format!("{}/keys/{}", self.base_url, key_id);
        let res = self.client.delete(url).bearer_auth(token).send().await?;

        if res.status().is_success() {
            Ok(())
        } else {
            Err(format!("Failed to delete key: {}", res.status()).into())
        }
    }

    pub async fn store_key(
        &self,
        project_id: &str,
        name: &str,
        value: &str,
        env_id: Option<Uuid>,
    ) -> Result<(), Box<dyn std::error::Error>> {
        let config = load_config();
        let token = config.token.ok_or("Not logged in. Use 'sentrix login'")?;

        let url = format!("{}/projects/{}/keys", self.base_url, project_id);
        let mut body = serde_json::json!({
            "name": name,
            "value": value,
        });
        if let Some(id) = env_id {
            body["environment_id"] = serde_json::json!(id);
        }

        let res = self
            .client
            .post(url)
            .bearer_auth(token)
            .json(&body)
            .send()
            .await?;

        if res.status().is_success() {
            Ok(())
        } else {
            Err(format!("Failed to store key: {}", res.status()).into())
        }
    }
}
