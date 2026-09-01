use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;

#[derive(Serialize, Deserialize, Default)]
pub struct Config {
    pub token: Option<String>,
    /// Local server config written by `sentrix up` / `sentrix bootstrap`.
    /// Optional so that users who only use the CLI to talk to a remote
    /// instance don't have to carry these fields.
    #[serde(default)]
    pub local: Option<LocalServer>,
}

#[derive(Serialize, Deserialize, Default, Clone)]
pub struct LocalServer {
    pub api_port: u16,
    pub web_port: u16,
    pub api_pid: Option<u32>,
    pub web_pid: Option<u32>,
    pub docker_stack: bool,
}

pub fn get_config_path() -> PathBuf {
    let home = directories::UserDirs::new()
        .map(|d| d.home_dir().to_path_buf())
        .unwrap_or_else(|| PathBuf::from("."));
    let config_dir = home.join(".sentrix");
    if !config_dir.exists() {
        fs::create_dir_all(&config_dir).ok();
    }
    config_dir.join("config.json")
}

pub fn get_state_dir() -> PathBuf {
    let home = directories::UserDirs::new()
        .map(|d| d.home_dir().to_path_buf())
        .unwrap_or_else(|| PathBuf::from("."));
    home.join(".sentrix")
}

pub fn get_env_path() -> PathBuf {
    get_state_dir().join(".env")
}

pub fn load_config() -> Config {
    let path = get_config_path();
    if let Ok(content) = fs::read_to_string(path) {
        serde_json::from_str(&content).unwrap_or_default()
    } else {
        Config::default()
    }
}

pub fn save_config(config: &Config) -> Result<(), Box<dyn std::error::Error>> {
    let path = get_config_path();
    let content = serde_json::to_string_pretty(config)?;
    fs::write(path, content)?;
    Ok(())
}

pub fn remove_config_dir() -> Result<(), Box<dyn std::error::Error>> {
    let state = get_state_dir();
    if state.exists() {
        fs::remove_dir_all(state)?;
    }
    Ok(())
}

/// Read `.env` from the state dir into an in-memory map. Used by the
/// local server to discover `JWT_SECRET`, `MASTER_KEY`, etc.
pub fn load_dotenv() -> std::collections::HashMap<String, String> {
    let mut out = std::collections::HashMap::new();
    let path = get_env_path();
    if let Ok(content) = fs::read_to_string(&path) {
        for line in content.lines() {
            let line = line.trim();
            if line.is_empty() || line.starts_with('#') {
                continue;
            }
            if let Some((k, v)) = line.split_once('=') {
                out.insert(k.trim().to_string(), v.trim().trim_matches('"').to_string());
            }
        }
    }
    out
}

pub fn write_dotenv(entries: &[(&str, &str)]) -> Result<(), Box<dyn std::error::Error>> {
    let path = get_env_path();
    let mut out = String::new();
    for (k, v) in entries {
        out.push_str(&format!("{}=\"{}\"\n", k, v));
    }
    fs::write(path, out)?;
    Ok(())
}
