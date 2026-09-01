//! `sentrix up` / `down` / `status` / `logs` — local server lifecycle.
//!
//! This is the dev-mode "single binary that brings everything up" experience.
//! We assume Docker is available (the installer verifies this) and run:
//!   - `postgres` and `redis` containers (via `docker compose`)
//!   - the `sentrix-api` binary in the background
//!   - (optionally) the Next.js dashboard, if a `frontend/` dir is present
//!
//! All state is persisted to `~/.sentrix/` so subsequent invocations know
//! what's running.

use crate::config::{get_env_path, get_state_dir, load_config, save_config, write_dotenv, LocalServer};
use std::fs;
use std::io::{BufRead, BufReader, Write};
use std::path::PathBuf;
use std::process::{Child, Command, Stdio};
use std::thread;
use std::time::Duration;

const COMPOSE_FILE: &str = r#"services:
  postgres:
    image: postgres:16-alpine
    container_name: sentrix-postgres
    environment:
      POSTGRES_USER: sentrix
      POSTGRES_PASSWORD: sentrix
      POSTGRES_DB: sentrix
    ports:
      - "5432:5432"
    volumes:
      - sentrix-postgres:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U sentrix"]
      interval: 3s
      timeout: 3s
      retries: 20

  redis:
    image: redis:7-alpine
    container_name: sentrix-redis
    ports:
      - "6379:6379"
    volumes:
      - sentrix-redis:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 3s
      timeout: 3s
      retries: 20

volumes:
  sentrix-postgres:
  sentrix-redis:
"#;

const API_PORT: u16 = 8080;
const WEB_PORT: u16 = 3000;

pub fn up() -> Result<(), Box<dyn std::error::Error>> {
    println!("→ Sentrix: bringing the stack up");
    ensure_docker()?;

    let state_dir = get_state_dir();
    fs::create_dir_all(&state_dir)?;
    let compose_path = state_dir.join("docker-compose.yml");
    fs::write(&compose_path, COMPOSE_FILE)?;

    // Write .env if missing. We persist JWT_SECRET and MASTER_KEY between
    // runs so restarts don't break existing encrypted data.
    let env_path = get_env_path();
    if !env_path.exists() {
        println!("→ Generating .env with fresh JWT_SECRET and MASTER_KEY");
        let jwt_secret = random_hex(64);
        let master_key = random_hex(32);
        write_dotenv(&[
            ("APP_ENV", "development"),
            ("SERVER_PORT", &API_PORT.to_string()),
            ("DATABASE_URL", "postgres://sentrix:sentrix@127.0.0.1:5432/sentrix"),
            ("REDIS_URL", "redis://127.0.0.1:6379/0"),
            ("JWT_SECRET", &jwt_secret),
            ("MASTER_KEY", &master_key),
            ("CORS_ALLOWED_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000"),
        ])?;
    }

    println!("→ Starting Postgres + Redis containers");
    run_compose(&compose_path, &["up", "-d", "--wait"])?;

    // Locate the API binary. After install.sh, it sits in ~/.sentrix/bin/.
    // In dev mode (running from the repo), we fall back to the target dir.
    let api_bin = locate_binary("sentrix-api", "Sentrix")
        .ok_or("Could not find sentrix-api binary. Re-run the installer.")?;

    println!("→ Starting API on http://127.0.0.1:{API_PORT}");
    let api_pid = spawn_detached(&api_bin, &[], &state_dir)?;

    // Try to also start the dashboard if it exists locally
    let web_pid = maybe_start_dashboard()?;

    // Wait for the API to be healthy
    println!("→ Waiting for API to become ready");
    wait_for_health(API_PORT, 20)?;

    // Persist state
    let mut cfg = load_config();
    cfg.local = Some(LocalServer {
        api_port: API_PORT,
        web_port: WEB_PORT,
        api_pid: Some(api_pid),
        web_pid,
        docker_stack: true,
    });
    save_config(&cfg)?;

    println!();
    println!("✓ Sentrix is up.");
    println!();
    println!("  API:        http://127.0.0.1:{API_PORT}");
    if web_pid.is_some() {
        println!("  Dashboard:  http://127.0.0.1:{WEB_PORT}");
    }
    println!();
    println!("Next steps:");
    println!("  sentrix open   # open the dashboard in your browser");
    println!("  sentrix logs   # tail the API log");
    println!("  sentrix status # show what's running");
    println!();
    Ok(())
}

pub fn down() -> Result<(), Box<dyn std::error::Error>> {
    println!("→ Sentrix: stopping the stack");
    let cfg = load_config();
    if let Some(local) = &cfg.local {
        for pid in [local.api_pid, local.web_pid].iter().flatten() {
            let _ = kill_pid(*pid);
        }
        if local.docker_stack {
            let compose_path = get_state_dir().join("docker-compose.yml");
            if compose_path.exists() {
                let _ = run_compose(&compose_path, &["down"]);
            }
        }
    } else {
        println!("No running stack found in this account.");
    }
    Ok(())
}

pub fn status() -> Result<(), Box<dyn std::error::Error>> {
    let cfg = load_config();
    match &cfg.local {
        Some(local) => {
            println!("API:        {} (pid {:?})", port_status(local.api_port), local.api_pid);
            println!(
                "Dashboard:  {} (pid {:?})",
                port_status(local.web_port),
                local.web_pid
            );
            println!("Docker:     {}", if local.docker_stack { "configured" } else { "not configured" });
        }
        None => println!("No stack is registered in this account. Run `sentrix up`."),
    }
    Ok(())
}

pub fn logs() -> Result<(), Box<dyn std::error::Error>> {
    let log_path = get_state_dir().join("api.log");
    if !log_path.exists() {
        println!("No log file at {}.", log_path.display());
        return Ok(());
    }
    let file = fs::File::open(&log_path)?;
    let reader = BufReader::new(file);
    for line in reader.lines().flatten() {
        println!("{}", line);
    }
    Ok(())
}

pub fn open() -> Result<(), Box<dyn std::error::Error>> {
    let url = "http://127.0.0.1:3000";
    println!("→ Opening {url} in your default browser...");
    let _ = Command::new("xdg-open").arg(url).status();
    let _ = Command::new("open").arg(url).status(); // macOS
    Ok(())
}

// ----------------------------------------------------------------------
// helpers
// ----------------------------------------------------------------------

fn ensure_docker() -> Result<(), Box<dyn std::error::Error>> {
    if Command::new("docker").arg("info").output().map(|o| o.status.success()).unwrap_or(false) {
        return Ok(());
    }
    Err("Docker is not running. Start Docker Desktop (or the daemon) and try again.".into())
}

fn run_compose(file: &PathBuf, args: &[&str]) -> Result<(), Box<dyn std::error::Error>> {
    // Try `docker compose` (v2) first, fall back to `docker-compose` (v1)
    let status = Command::new("docker")
        .arg("compose")
        .arg("-f")
        .arg(file)
        .args(args)
        .status();
    let status = match status {
        Ok(s) if s.success() => return Ok(()),
        Ok(_) => Command::new("docker-compose").arg("-f").arg(file).args(args).status(),
        Err(_) => Command::new("docker-compose").arg("-f").arg(file).args(args).status(),
    };
    if !status.map(|s| s.success()).unwrap_or(false) {
        return Err("docker compose failed".into());
    }
    Ok(())
}

fn locate_binary(primary: &str, fallback: &str) -> Option<PathBuf> {
    let home = directories::UserDirs::new()?.home_dir().to_path_buf();
    let candidates = vec![
        home.join(".sentrix").join("bin").join(primary),
        home.join(".sentrix").join("bin").join(fallback),
        PathBuf::from(format!("./target/release/{}", fallback)),
        PathBuf::from(format!("./target/release/{}", primary)),
        PathBuf::from(format!("target/release/{}", fallback)),
    ];
    candidates.into_iter().find(|p| p.exists())
}

fn spawn_detached(bin: &PathBuf, args: &[&str], log_dir: &PathBuf) -> Result<u32, Box<dyn std::error::Error>> {
    let log_path = log_dir.join("api.log");
    let log_file = fs::OpenOptions::new()
        .create(true)
        .append(true)
        .open(&log_path)?;
    let log_file_err = log_file.try_clone()?;

    let mut cmd = Command::new(bin);
    cmd.args(args)
        .stdin(Stdio::null())
        .stdout(Stdio::from(log_file))
        .stderr(Stdio::from(log_file_err))
        .env("RUST_LOG", "info,sqlx=warn");
    let child: Child = cmd.spawn()?;
    Ok(child.id())
}

fn maybe_start_dashboard() -> Result<Option<u32>, Box<dyn std::error::Error>> {
    let cwd = std::env::current_dir()?;
    let frontend = cwd.join("frontend");
    if !frontend.exists() {
        return Ok(None);
    }
    println!("→ Starting dashboard on http://127.0.0.1:{WEB_PORT}");
    let state_dir = get_state_dir();
    let log_path = state_dir.join("web.log");
    let log_file = fs::OpenOptions::new()
        .create(true)
        .append(true)
        .open(&log_path)?;
    let log_file_err = log_file.try_clone()?;

    let child = Command::new("pnpm")
        .arg("--dir")
        .arg(&frontend)
        .arg("dev")
        .stdin(Stdio::null())
        .stdout(Stdio::from(log_file))
        .stderr(Stdio::from(log_file_err))
        .spawn()?;
    Ok(Some(child.id()))
}

fn wait_for_health(port: u16, max_secs: u64) -> Result<(), Box<dyn std::error::Error>> {
    let url = format!("http://127.0.0.1:{}/health", port);
    for _ in 0..max_secs * 4 {
        if let Ok(resp) = reqwest::blocking::get(&url) {
            if resp.status().is_success() {
                return Ok(());
            }
        }
        thread::sleep(Duration::from_millis(250));
    }
    Err(format!("API did not become ready on :{} within {}s", port, max_secs).into())
}

fn port_status(port: u16) -> String {
    if std::net::TcpStream::connect(("127.0.0.1", port)).is_ok() {
        format!("http://127.0.0.1:{}  (up)", port)
    } else {
        format!("http://127.0.0.1:{}  (down)", port)
    }
}

fn kill_pid(pid: u32) -> Result<(), Box<dyn std::error::Error>> {
    Command::new("kill")
        .arg("-TERM")
        .arg(pid.to_string())
        .status()
        .map_err(|e| e.into())
        .and_then(|s| if s.success() { Ok(()) } else { Err("kill failed".into()) })
}

fn random_hex(bytes: usize) -> String {
    use rand::RngCore;
    let mut buf = vec![0u8; bytes];
    rand::thread_rng().fill_bytes(&mut buf);
    buf.iter().map(|b| format!("{:02x}", b)).collect()
}

pub fn _silence_unused_write() {
    // Touch the trait so the file compiles cleanly if we later add helpers.
    let _ = std::io::sink().write_all(b"");
}
