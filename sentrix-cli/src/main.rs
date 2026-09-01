mod api;
mod config;

use crate::api::ApiClient;
use crate::config::{load_config, save_config};
use clap::{Parser, Subcommand};
use inquire::{Password, Text};
use std::fs;
use std::process::Command;

#[derive(Parser)]
#[command(name = "sentrix")]
#[command(
    about = "Sentrix CLI — encrypted secret management for your projects",
    long_about = "sentrix talks to a Sentrix server (hosted or self-hosted) to store,\n\
                  version, and inject secrets into your dev and CI workflows."
)]
struct Cli {
    #[command(subcommand)]
    command: Commands,
}

#[derive(Subcommand)]
enum Commands {
    /// Authenticate with Sentrix
    Login,
    /// Initialize a new project in the current directory
    Init,
    /// Pull secrets from Sentrix into a .env file
    Pull {
        /// Environment to pull from (e.g. Production, Staging)
        #[arg(short, long)]
        env: Option<String>,
    },
    /// List all secrets in a project
    List {
        /// Environment to list from
        #[arg(short, long)]
        env: Option<String>,
        /// Show decrypted values (caution!)
        #[arg(short, long)]
        reveal: bool,
    },
    /// Create or update a secret
    Set {
        /// Name of the secret
        name: String,
        /// Value of the secret
        value: String,
        /// Environment to assign to
        #[arg(short, long)]
        env: Option<String>,
    },
    /// Remove a secret by name
    Remove {
        /// Name of the secret
        name: String,
        /// Environment to scope to
        #[arg(short, long)]
        env: Option<String>,
    },
    /// Run a command with Sentrix secrets injected
    Run {
        /// Environment to inject from (e.g. Production, Staging)
        #[arg(short, long)]
        env: Option<String>,
        #[arg(trailing_var_arg = true)]
        args: Vec<String>,
    },
    /// COMPLETELY REMOVE Sentrix CLI and its configuration from your system
    Uninstall,
}

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let cli = Cli::parse();
    let api = ApiClient::new();

    match cli.command {
        Commands::Login => {
            println!("🔒 Starting Sentrix Authentication...");
            let identifier = Text::new("Email or username:").prompt()?;
            let password = Password::new("Password:").prompt()?;

            println!("📡 Authenticating with backend...");
            let token = api.login(&identifier, &password).await?;

            let mut config = load_config();
            config.token = Some(token);
            save_config(&config)?;

            println!("✅ Successfully authenticated. Token saved to ~/.sentrix/config.json");
        }
        Commands::Init => {
            println!("🚀 Initializing Sentrix Project...");
            let project_id = Text::new("Project ID:").prompt()?;

            let config_content = serde_json::json!({
                "project_id": project_id
            });

            fs::write(
                ".sentrix.json",
                serde_json::to_string_pretty(&config_content)?,
            )?;
            println!("✅ Project initialized. Config saved to .sentrix.json");
        }
        Commands::Pull { env } => {
            println!("📥 Pulling secrets from Sentrix...");

            // Read project_id from .sentrix.json
            let sentrix_config: serde_json::Value =
                serde_json::from_str(&fs::read_to_string(".sentrix.json")?)?;
            let project_id = sentrix_config["project_id"]
                .as_str()
                .ok_or("Invalid .sentrix.json")?;

            let env_id = if let Some(env_name) = env {
                println!("🌍 Filtering by environment: {}...", env_name);
                Some(resolve_env_id(&api, project_id, &env_name).await?)
            } else {
                None
            };

            let keys = api.get_decrypted_keys(project_id, env_id).await?;

            let mut env_content = String::new();
            for key in keys {
                env_content.push_str(&format!("{}={}\n", key.name, key.value));
            }

            fs::write(".env", env_content)?;
            println!("✅ Secrets synced to .env");
        }
        Commands::List { env, reveal } => {
            let sentrix_config: serde_json::Value =
                serde_json::from_str(&fs::read_to_string(".sentrix.json")?)?;
            let project_id = sentrix_config["project_id"]
                .as_str()
                .ok_or("Invalid .sentrix.json")?;

            let env_id = if let Some(env_name) = env {
                println!("🌍 Filtering by environment: {}...", env_name);
                Some(resolve_env_id(&api, project_id, &env_name).await?)
            } else {
                None
            };

            let keys = api.get_decrypted_keys(project_id, env_id).await?;

            println!("\n{:<30} {:<30}", "SECRET KEY", "VALUE");
            println!("{:-<60}", "");

            for key in keys {
                let display_value = if reveal {
                    key.value
                } else {
                    "••••••••••••••••".to_string()
                };
                println!("{:<30} {:<30}", key.name, display_value);
            }
            println!("");
        }
        Commands::Set { name, value, env } => {
            let sentrix_config: serde_json::Value =
                serde_json::from_str(&fs::read_to_string(".sentrix.json")?)?;
            let project_id = sentrix_config["project_id"]
                .as_str()
                .ok_or("Invalid .sentrix.json")?;

            let env_id = if let Some(env_name) = env {
                println!("🌍 Scoping to environment: {}...", env_name);
                Some(resolve_env_id(&api, project_id, &env_name).await?)
            } else {
                None
            };

            api.store_key(project_id, &name, &value, env_id).await?;
            println!("✅ Secret '{}' successfully stored and encrypted.", name);
        }
        Commands::Remove { name, env } => {
            let sentrix_config: serde_json::Value =
                serde_json::from_str(&fs::read_to_string(".sentrix.json")?)?;
            let project_id = sentrix_config["project_id"]
                .as_str()
                .ok_or("Invalid .sentrix.json")?;

            let env_id = if let Some(env_name) = env {
                Some(resolve_env_id(&api, project_id, &env_name).await?)
            } else {
                None
            };

            let keys = api.get_decrypted_keys(project_id, env_id).await?;
            let key = keys
                .iter()
                .find(|k| k.name == name)
                .ok_or_else(|| format!("Secret '{}' not found", name))?;

            api.delete_key(key.id).await?;
            println!("✅ Secret '{}' removed successfully.", name);
        }
        Commands::Run { env, args } => {
            if args.is_empty() {
                println!("❌ No command provided to run.");
                return Ok(());
            }

            println!("⚡ Fetching secrets for injection...");
            let sentrix_config: serde_json::Value =
                serde_json::from_str(&fs::read_to_string(".sentrix.json")?)?;
            let project_id = sentrix_config["project_id"]
                .as_str()
                .ok_or("Invalid .sentrix.json")?;

            let env_id = if let Some(env_name) = env {
                println!("🌍 Filtering by environment: {}...", env_name);
                Some(resolve_env_id(&api, project_id, &env_name).await?)
            } else {
                None
            };

            let keys = api.get_decrypted_keys(project_id, env_id).await?;

            println!("🚀 Starting process: {}...", args.join(" "));

            let mut cmd = Command::new(&args[0]);
            if args.len() > 1 {
                cmd.args(&args[1..]);
            }

            for key in keys {
                cmd.env(key.name, key.value);
            }

            let mut child = cmd.spawn()?;
            child.wait()?;
        }
        Commands::Uninstall => {
            println!("⚠️  WARNING: This will permanently delete your Sentrix configuration.");
            let confirm = Text::new("Are you sure you want to proceed? (yes/no):").prompt()?;
            if confirm.to_lowercase() == "yes" {
                println!("🧹 Cleaning up configuration...");
                crate::config::remove_config_dir()?;
                println!("✅ Sentrix configuration removed.");
                println!("💡 To finish uninstallation, please remove the 'sentrix' binary from your PATH (e.g., /usr/local/bin/sentrix).");
            } else {
                println!("❌ Uninstallation cancelled.");
            }
        }
    }

    Ok(())
}

async fn resolve_env_id(
    api: &ApiClient,
    project_id: &str,
    env_name: &str,
) -> Result<uuid::Uuid, Box<dyn std::error::Error>> {
    let envs = api.get_environments(project_id).await?;
    let env = envs
        .iter()
        .find(|e| e.name.to_lowercase() == env_name.to_lowercase())
        .ok_or_else(|| format!("Environment '{}' not found in this project", env_name))?;
    Ok(env.id)
}
