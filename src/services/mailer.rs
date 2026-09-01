use crate::config::MailerConfig;
use std::path::PathBuf;
use tokio::fs;
use tracing::info;

#[derive(Debug, Clone)]
pub struct EmailMessage {
    pub to: String,
    pub subject: String,
    pub text: String,
    pub html: Option<String>,
}

#[async_trait::async_trait]
pub trait EmailSender: Send + Sync {
    async fn send(&self, message: EmailMessage) -> Result<(), String>;
}

/// Default mailer: writes the rendered email to `tmp/mail/<timestamp>-<to>.eml`.
/// This is the safe default for local development.
pub struct CaptureMailer {
    pub from: String,
    pub output_dir: PathBuf,
}

impl CaptureMailer {
    pub fn new(from: String) -> Self {
        Self {
            from,
            output_dir: PathBuf::from("tmp/mail"),
        }
    }
}

#[async_trait::async_trait]
impl EmailSender for CaptureMailer {
    async fn send(&self, message: EmailMessage) -> Result<(), String> {
        fs::create_dir_all(&self.output_dir)
            .await
            .map_err(|e| e.to_string())?;
        let ts = chrono::Utc::now().format("%Y%m%dT%H%M%S%f");
        let safe_to = message
            .to
            .chars()
            .map(|c| {
                if c.is_ascii_alphanumeric() || c == '.' || c == '-' {
                    c
                } else {
                    '_'
                }
            })
            .collect::<String>();
        let path = self.output_dir.join(format!("{ts}-{safe_to}.eml"));
        let body = format!(
            "From: {}\nTo: {}\nSubject: {}\nContent-Type: text/plain; charset=utf-8\n\n{}\n",
            self.from, message.to, message.subject, message.text
        );
        fs::write(&path, body).await.map_err(|e| e.to_string())?;
        info!(target: "mailer", to = %message.to, subject = %message.subject, "captured email to {}", path.display());
        Ok(())
    }
}

pub fn build_default_mailer(cfg: &MailerConfig) -> Box<dyn EmailSender> {
    if cfg.capture_locally {
        Box::new(CaptureMailer::new(cfg.from.clone()))
    } else {
        // No SMTP impl yet; fall back to capture for safety rather than dropping
        // messages. The misconfig is loud and visible in logs.
        tracing::warn!(
            "MAIL_CAPTURE_LOCALLY=false but no SMTP mailer is configured; falling back to local capture."
        );
        Box::new(CaptureMailer::new(cfg.from.clone()))
    }
}

pub fn build_default_mailer_arc(
    cfg: &crate::config::MailerConfig,
) -> std::sync::Arc<dyn EmailSender> {
    std::sync::Arc::from(build_default_mailer(cfg))
}
