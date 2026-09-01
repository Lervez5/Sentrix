// Integration test for the full authentication flow. Requires:
// - DATABASE_URL pointing at a reachable PostgreSQL with migrations applied
// - REDIS_URL pointing at a reachable Redis
// - SENTRIX_TEST_BASE_URL pointing at a running Sentrix server
//
// Run with:
//   SENTRIX_TEST_BASE_URL=http://127.0.0.1:8090 \
//   DATABASE_URL=postgres://... REDIS_URL=redis://... \
//   cargo test -p Sentrix --test auth_flow -- --test-threads=1 --nocapture
//
// This test is `#[ignore]` by default; run with `-- --ignored` to opt in.

use reqwest::cookie::Jar;
use reqwest::Client;
use serde_json::json;
use std::sync::Arc;

fn base_url() -> String {
    std::env::var("SENTRIX_TEST_BASE_URL").unwrap_or_else(|_| "http://127.0.0.1:8090".into())
}

fn unique_email() -> String {
    let n = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .unwrap()
        .as_nanos();
    format!("auth-it-{}@example.test", n)
}

fn password() -> &'static str {
    "Sup3rSecret!Pass"
}

fn new_client() -> (Client, Arc<Jar>) {
    let jar = Arc::new(Jar::default());
    let client = reqwest::Client::builder()
        .cookie_provider(jar.clone())
        .build()
        .unwrap();
    (client, jar)
}

#[tokio::test]
#[ignore = "requires running Sentrix + Postgres + Redis; opt in with --ignored"]
async fn end_to_end_auth_flow() {
    let base = base_url();
    let (client, jar) = new_client();
    let email = unique_email();

    // 1) Register
    let nanos = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .unwrap()
        .as_nanos();
    let username = format!("u{}", nanos);
    let res = client
        .post(format!("{base}/api/auth/register"))
        .json(&json!({
            "username": username,
            "email": email,
            "password": password(),
        }))
        .send()
        .await
        .unwrap();
    assert_eq!(
        res.status().as_u16(),
        201,
        "register failed: {:?}",
        res.text().await
    );
    let body: serde_json::Value = res.json().await.unwrap();
    assert!(
        body.get("password_hash").is_none(),
        "password_hash must not leak"
    );

    // 2) Login by email
    let res = client
        .post(format!("{base}/api/auth/login"))
        .json(&json!({ "identifier": email, "password": password() }))
        .send()
        .await
        .unwrap();
    assert_eq!(res.status().as_u16(), 200, "login failed");
    let body: serde_json::Value = res.json().await.unwrap();
    let access = body["access_token"].as_str().unwrap().to_string();
    assert!(!access.is_empty());

    // 3) Profile with bearer
    let res = client
        .get(format!("{base}/api/profile"))
        .bearer_auth(&access)
        .send()
        .await
        .unwrap();
    assert_eq!(
        res.status().as_u16(),
        200,
        "profile failed: {:?}",
        res.text().await
    );

    // 4) Refresh from cookie
    let res = client
        .post(format!("{base}/api/auth/refresh"))
        .json(&json!({}))
        .send()
        .await
        .unwrap();
    assert_eq!(
        res.status().as_u16(),
        200,
        "refresh failed: {:?}",
        res.text().await
    );
    let body: serde_json::Value = res.json().await.unwrap();
    let access2 = body["access_token"].as_str().unwrap().to_string();
    assert_ne!(access, access2, "refresh must rotate access token");

    // 5) Sessions listing
    let res = client
        .get(format!("{base}/api/sessions"))
        .bearer_auth(&access2)
        .send()
        .await
        .unwrap();
    assert_eq!(res.status().as_u16(), 200);
    let body: serde_json::Value = res.json().await.unwrap();
    assert!(body.is_array());
    assert!(body.as_array().unwrap().len() >= 1);

    // 6) Logout revokes refresh cookie
    let res = client
        .post(format!("{base}/api/auth/logout"))
        .json(&json!({}))
        .send()
        .await
        .unwrap();
    assert_eq!(res.status().as_u16(), 204);

    // 7) Refresh after logout fails
    let res = client
        .post(format!("{base}/api/auth/refresh"))
        .json(&json!({}))
        .send()
        .await
        .unwrap();
    assert_eq!(res.status().as_u16(), 401);
    let _ = jar;
}

#[tokio::test]
#[ignore = "requires running Sentrix; opt in with --ignored"]
async fn lockout_after_five_failed_logins() {
    let base = base_url();
    let (client, _jar) = new_client();
    let nanos = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .unwrap()
        .as_nanos();
    let username = format!("lo{}", nanos);
    let email = format!("lo{}@example.test", nanos);

    // register
    let nanos = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .unwrap()
        .as_nanos();
    let username = format!("rl{}", nanos);
    let email = format!("rl{}@example.test", nanos);
    let _ = client
        .post(format!("{base}/api/auth/register"))
        .json(&json!({
            "username": username,
            "email": email,
            "password": password(),
        }))
        .send()
        .await
        .unwrap();

    // 5 wrong attempts
    for _ in 0..5 {
        let res = client
            .post(format!("{base}/api/auth/login"))
            .json(&json!({ "identifier": email, "password": "wrong" }))
            .send()
            .await
            .unwrap();
        assert_eq!(
            res.status().as_u16(),
            401,
            "expected wrong-password 401, got {}",
            res.status()
        );
    }

    // 6th attempt with CORRECT password should still be locked.
    let res = client
        .post(format!("{base}/api/auth/login"))
        .json(&json!({ "identifier": email, "password": password() }))
        .send()
        .await
        .unwrap();
    assert_eq!(res.status().as_u16(), 401, "expected account to be locked");
    let body: serde_json::Value = res.json().await.unwrap();
    assert!(
        body["error"].as_str().unwrap_or("").contains("locked"),
        "expected lockout error, got: {body}"
    );
}

#[tokio::test]
#[ignore = "requires running Sentrix; opt in with --ignored"]
async fn rate_limit_returns_429_with_retry_after() {
    let base = base_url();
    let client = reqwest::Client::new();

    // Burst 35 logins (default auth limit is 30/60s). 30 should pass
    // through as 401 invalid creds and the 31st should be 429.
    // If the operator raised the limit via RATE_LIMIT_AUTH_LIMIT, skip.
    if std::env::var("SENTRIX_TEST_SKIP_RATE_LIMIT").is_ok() {
        eprintln!("SENTRIX_TEST_SKIP_RATE_LIMIT set; skipping rate-limit test");
        return;
    }

    let mut saw_429 = false;
    for i in 0..40 {
        let res = client
            .post(format!("{base}/api/auth/login"))
            .json(&json!({ "identifier": "nope@nope.test", "password": "wrong" }))
            .send()
            .await
            .unwrap();
        if res.status().as_u16() == 429 {
            assert!(
                res.headers().contains_key("retry-after"),
                "rate-limit response must include Retry-After"
            );
            saw_429 = true;
            break;
        }
        assert_eq!(res.status().as_u16(), 401, "iter {i} unexpected status");
    }
    assert!(saw_429, "expected at least one 429 within 40 attempts");
}
