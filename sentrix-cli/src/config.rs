use serde::{Serialize, Deserialize};
use std::fs;
use std::path::PathBuf;

#[derive(Serialize, Deserialize, Default)]
pub struct Config {
    pub token: Option<String>,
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
    let home = directories::UserDirs::new()
        .map(|d| d.home_dir().to_path_buf())
        .unwrap_or_else(|| PathBuf::from("."));
    let config_dir = home.join(".sentrix");
    if config_dir.exists() {
        fs::remove_dir_all(config_dir)?;
    }
    Ok(())
}
