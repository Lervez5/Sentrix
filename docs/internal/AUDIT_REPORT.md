# Sentrix — Full Project Audit (Hand-off Report)

> Goal of this document: give an AI assistant (or new engineer) a complete, accurate picture of **what Sentrix is, what is built, what is broken, and what we want to add**. Every claim is anchored to a file/line so it can be verified.
>
> Repo: `/home/lervez/Desktop/Sentrix` · Stack: Rust (Actix-Web) backend + Rust CLI + Next.js 15 / React 19 frontend · DB: PostgreSQL (SeaORM) + Redis.

---

## 0. TL;DR

- **Backend (Rust/Actix)**: ~80% of the core secret-management API is implemented and **compiles + ran successfully** (see `backend.log`). Auth (Argon2id + JWT), AES-256-GCM encryption, projects/environments/keys CRUD all work.
- **CLI (Rust)**: **DOES NOT COMPILE** — there is a missing enum variant (`Commands::Remove`) at `sentrix-cli/src/main.rs:155`. This also breaks `setup.sh`. Login is faked, so even after it compiles, the documented end-to-end flow won't authenticate against the real backend.
- **Frontend (Next.js)**: Visually polished marketing site + partial dashboard. Login and project listing are wired to the API; secrets/environments/api-keys pages are mostly UI shells with hardcoded data.
- **Tests**: None anywhere.
- **Docs**: Extensive (30+ `.mdx` files) and describe a much larger product than what is built (orgs, vaults, webhooks, SOC2, zero-trust, rotation, SDKs, CI/CD, etc.).

---

## 1. Architecture Overview

```
Sentrix/
├── src/                  # Backend (Actix-Web, Rust) — compiles & runs
│   ├── main.rs           # Boot: config -> db -> redis -> auto-migrate -> server
│   ├── config.rs         # Env config (SERVER_*, DATABASE_URL, REDIS_URL, JWT_*, MASTER_KEY)
│   ├── routes.rs         # All route wiring
│   ├── state.rs          # AppState { config, db, redis }
│   ├── database.rs       # Postgres (SeaORM) + Redis (deadpool) init
│   ├── auth/jwt.rs       # JWT create/verify (HS256, exp/iat claims)
│   ├── crypto/           # hashing.rs (Argon2id), encryption.rs (AES-256-GCM via ring)
│   ├── models/           # SeaORM entities: user, key, project, environment, content_block
│   ├── services/         # user, project, key, environment (business logic)
│   ├── controllers/      # HTTP handlers (auth, user, project, key, environment, content)
│   ├── middleware/       # jwt_auth.rs, rate_limit.rs
│   └── error.rs          # AppError + HTTP mapping
├── migration/            # SeaORM migrations (000001..000005)
├── sentrix-cli/          # CLI (Rust) — BROKEN (won't compile)
│   └── src/{main.rs, api.rs, config.rs}
├── frontend/             # Next.js 15 / React 19 / Tailwind 4 / TanStack Query
│   └── src/app/...       # landing, login, register, dashboard/*
├── docs/                 # 30+ .mdx product/API docs (product vision, mostly ahead of code)
├── frontend/content/docs/# MDX docs rendered by the site
├── docker-compose.yml    # app + postgres + redis (dev)
├── Dockerfile            # multi-stage Rust build
├── scripts/              # build & dev scripts (setup.sh, uninstall.sh, test_e2e.sh)
└── DEVELOPER_PLAYBOOK.md # end-to-end test procedure
```

---

## 2. What Is Built and Working

### Backend (functional)

| Capability | Status | Location |
| --- | --- | --- |
| Auth: register/login, Argon2id hashing | ✅ | `controllers/auth_controller.rs`, `services/user_service.rs`, `crypto/hashing.rs` |
| JWT issue/verify | ✅ | `auth/jwt.rs`, `middleware/jwt_auth.rs` |
| AES-256-GCM encrypt/decrypt of secrets | ✅ | `crypto/encryption.rs`, `services/key_service.rs` |
| Projects CRUD (ownership-scoped) | ✅ | `controllers/project_controller.rs`, `services/project_service.rs` |
| Environments CRUD | ✅ | `controllers/environment_controller.rs`, `services/environment_service.rs` |
| Keys (secrets) CRUD + decrypt endpoints | ✅ | `controllers/key_controller.rs`, `services/key_service.rs` |
| Content blocks (CMS/docs) | ✅ | `controllers/content_controller.rs` |
| Auto-run migrations on boot | ✅ | `src/main.rs:44` |
| Rate limiting middleware (Redis) | ⚠️ present, buggy (see §4) | `middleware/rate_limit.rs` |
| CORS | ⚠️ wide open (see §4) | `src/main.rs:58` |

The backend **started and served real traffic** on 2026-04-02 (`backend.log` lines 109–146): connected to Postgres+Redis, applied migrations, registered a user, created a project, stored + decrypted a key. So the core backend is real and runnable.

### Frontend (partial)

- Login page calls real backend (`frontend/src/app/login/page.tsx:41`).
- Dashboard overview fetches + creates projects against real API (`frontend/src/app/dashboard/page.tsx:16,122`).
- Auth token stored in `localStorage` (`frontend/src/lib/auth.ts`), attached via axios interceptor (`frontend/src/lib/api.ts`).

---

## 3. What Is Broken (must fix before "production-ready")

### 🔴 P0 — CLI does not compile

- `sentrix-cli/src/main.rs:155` matches `Commands::Remove { name, env }`, but the `enum Commands` (lines 19–60) only declares: `Login, Init, Pull, List, Set, Run, Uninstall`. There is **no `Remove` variant**.
- Consequence: `cargo build -p sentrix-cli` fails; `setup.sh` (which builds the CLI) fails; the CLI binary cannot be produced at all.
- Fix: either add `Remove { name: String, #[arg(short,long)] env: Option<String> }` to the enum, or delete the match arm.

### 🔴 P0 — CLI login is mocked

- `sentrix-cli/src/main.rs:73-83` does **not** call the backend. It fabricates a fake JWT (`eyJ...` + username length) and saves it.
- Every authenticated CLI command (`pull`, `list`, `set`, `remove`, `run`) sends that fake token via `Bearer` (`sentrix-cli/src/api.rs`) → backend rejects with `InvalidToken` (`backend.log:136`).
- The Playbook's "Zero-to-Hero" flow (login → init → pull → run) therefore **cannot succeed end-to-end**.
- Fix: implement real `POST /api/auth/login`, persist the returned token, and read it in `api.rs`.

### 🟠 P1 — Database migration drift (fresh installs will fail)

- The `keys` table migration `migration/src/m20240101_000002_create_keys_table.rs` creates only `id, user_id, name, encrypted_value, nonce, created_at, updated_at`.
- The Rust model `src/models/key.rs:10-11` and `key_service.rs` require `project_id` and `environment_id` columns (FKs to projects/environments).
- Yet `backend.log:133` shows the running DB **does** have those columns. That means the committed migrations no longer match the dev database — a fresh `cargo run` would create a `keys` table without `project_id`/`environment_id` and then crash on every key insert/filter.
- Fix: add a migration (e.g. `000006`) that adds `project_id UUID` and `environment_id UUID` (with FKs) to `keys`, matching the model.

### 🟠 P1 — Config path / CLI↔Docs mismatch

- CLI writes token to `~/.config/sentrix/cli/config.json` (`sentrix-cli/src/config.rs:12`, via `directories` crate) but `DEVELOPER_PLAYBOOK.md` tells users to inspect `~/.sentrix/config.json`. Pick one location and make docs + code agree.

### 🟡 P2 — CORS is fully open

- `src/main.rs:58-62`: `allow_any_origin()` + `allow_any_method()` + `allow_any_header()`. Fine for local dev, unacceptable for prod. Lock to known origins; consider credentials/CSRF handling if cookie auth is ever added.

### 🟡 P2 — Rate limiter is weak

- `src/middleware/rate_limit.rs`:
  - `req.app_data::<Data<AppState>>().unwrap()` (line 57) can **panic** if AppState isn't registered.
  - Uses `set_ex(key, count+1, period)` which **resets the TTL on every request**, so the window never elapses under continuous traffic (no real sliding window).
  - Increments the counter even when the downstream request is unauthorized.
  - No per-user key, no differentiation between sensitive (auth) vs normal routes beyond a fixed limit.
- Fix: use a proper sliding-window / token-bucket in Redis (`INCR`+`EXPIRE` only on first hit, or `RedisSortedSet` window), key by IP **and** user id.

### 🟡 P2 — No tests at all

- No `#[cfg(test)]`, no `tests/`, no frontend/Playwright, no CLI integration tests. For a security product this is a major gap (regression risk on crypto, authz, migrations).

### 🟡 P3 — Default secrets in compose/env

- `docker-compose.yml` and `.env.example` ship `MASTER_KEY=replace_me_with_32_char_master_key_123` and `JWT_SECRET=replace_me_with_...`. If run as-is, crypto is weak. Recommend: fail fast on detected default secrets, and document `openssl rand -hex 32/64` generation.

---

## 4. Security Notes (current implementation)

**Good:** Argon2id password hashing (`crypto/hashing.rs`), AES-256-GCM with per-secret random nonce (`crypto/encryption.rs`), JWT auth middleware on all `/api` routes except `/api/auth/*` and `/api/content/*`, ownership checks on keys (`key_service.rs:79`), role claim present in JWT.

**Concerns:**

- `MASTER_KEY` is truncated to first 32 bytes (`key_service.rs:12-19`); silently ignores extra entropy.
- JWT is HS256 with no refresh/revocation; only `exp`. No refresh tokens, no logout invalidation.
- `role` is hardcoded to `"User"` on register (`user_service.rs:38`); no admin/RBAC enforcement beyond claim existence.
- No email verification, no account lockout after failed logins (rate limit is IP-only and weak).
- `content` create/update/delete endpoints require *any* valid JWT (no admin role check) — open CMS write.
- No TLS termination in the app; dev only.
- `.env` is git-ignored (good, `.gitignore` line 2) but `docker-compose.yml` embeds secrets inline.

---

## 5. Frontend Maturity

| Area | State |
| --- | --- |
| Marketing/landing pages | ✅ Polished (Next 15 + Tailwind 4 + framer-motion) |
| Auth (login/register) | ✅ Wired to API |
| Dashboard: projects list + create | ✅ Wired to API |
| Dashboard: secrets/environments/api-keys | ⚠️ Mostly UI shells / placeholders (`frontend/src/app/dashboard/secrets/page.tsx` is static marketing copy) |
| Dashboard stats cards | 🔴 Hardcoded numbers ("17 secrets", "5 envs") |
| Docs site (`/docs`) | ✅ Renders `frontend/content/docs/*.mdx` |

The frontend is a strong UI skeleton but the secret-management workflows (viewing/decrypting secrets, managing environments, API keys) are not connected to real data yet.

---

## 6. Features We Want to Add (Roadmap)

This is the backlog to hand to the AI. Grouped by theme. Items marked **(docs exist)** already have a spec in `docs/` but no implementation.

### A. Fix foundations (do first)

1. Make the CLI compile (add `Remove` variant) and implement real `login`.
2. Add the missing `keys.project_id`/`environment_id` migration.
3. Add a test suite: backend unit tests (crypto round-trip, authz), integration tests (`actix-web::test` against a test Postgres), CLI e2e against a mock server, frontend component/API tests.
4. Harden CORS + rate limiter; add startup guard for default secrets.

### B. Core secret-management completeness

5. Frontend: real Secrets list/create/edit/delete + reveal/decrypt flow (wire `GET /api/projects/{id}/keys/decrypted`, `POST/PUT/DELETE /api/keys/{id}`).
2. Frontend: Environments management UI (create/list per project).
3. Frontend: API Keys management UI (today there is no API-key issuance endpoint at all — only user JWTs).
4. Secret versioning / history.
5. Bulk import/export of `.env` in the UI and CLI.

### C. Product features described in docs but not built
 1. **Organizations & Teams** (docs/orgs.mdx) — multi-user orgs, members, roles beyond single "User".
 2. **Vaults** (docs/vaults.mdx) — nested secret containers beyond Project→Environment.
 3. **Secret Rotation** (docs/rotation.mdx) — scheduled/automated rotation + webhook notifications.
 4. **Webhooks** (docs/webhooks.mdx) — emit events on secret access/change.
 5. **Audit Log / Compliance** (docs/audit.mdx, docs/soc2.mdx) — record every secret read/write; export for SOC2.
 6. **Zero-Trust / Proofs** (docs/zero-trust.mdx, docs/proofs.mdx) — attestation that secrets never hit disk, signed proofs.
 7. **Visibility / Linking** (docs/visibility.mdx, docs/linking.mdx) — cross-project references, secret lineage.
 8. **SDKs** (docs/sdks.mdx) — official SDKs for Node/Python/Go to fetch secrets at runtime.
 9. **CI/CD integration** (docs/guides/cicd.mdx) — GitHub Actions / GitLab masks, ephemeral tokens.
10. **Layouts / Structure** (docs/layouts.mdx, docs/structure.mdx) — UI/org scaffolding.

### D. Platform / Ops
 1. Refresh-token + logout/invalidation flow; API-key scopes & expiry.
 2. Admin RBAC enforcement (real `role` checks in controllers, especially content CMS).
 3. Account lockout + stronger per-user rate limiting; CAPTCHA on register.
 4. TLS / reverse-proxy guidance; production Docker compose with secrets manager.
 5. Observability: structured metrics, health/deps endpoint (Redis/PG liveness), tracing export.
  6. `scripts/setup.sh` fixes: it references `target/release/sentrix` but the CLI crate is named `sentrix-cli` (binary = `target/release/sentrix-cli`). Align names.
 7. Keep `DEVELOPER_PLAYBOOK.md` and `docs/` in sync with implemented commands (e.g. CLI has `set`/`list`/`remove` not mentioned in the Playbook).

---

## 7. Quick Start (current, accurate)

```bash
# Backend (works)
cp .env.example .env        # set real DATABASE_URL, REDIS_URL, JWT_SECRET, MASTER_KEY
docker-compose up -d        # postgres + redis (or run locally)
cargo run                   # builds + auto-migrates + serves :8080

# Frontend (separate terminal)
cd frontend && pnpm install && pnpm dev   # :3000

# CLI — currently BROKEN (won't compile). After P0 fix:
cargo build --release -p sentrix-cli
sudo cp target/release/sentrix-cli /usr/local/bin/sentrix
sentrix login   # must be implemented for real auth
```

---

## 8. Prioritized Action List (for the AI to execute)

1. **[P0]** Fix CLI compile: add `Remove` variant to `enum Commands` in `sentrix-cli/src/main.rs`.
2. **[P0]** Implement real CLI `login` (`POST /api/auth/login`) and persist token; consume it in `api.rs`.
3. **[P1]** Add SeaORM migration adding `project_id` + `environment_id` to `keys` (FKs) to match `src/models/key.rs`.
4. **[P1]** Align CLI config path with docs (`~/.sentrix/config.json`) or update the Playbook.
5. **[P2]** Lock CORS to known origins; rewrite rate limiter with a real sliding window + per-user keying; remove `.unwrap()`.
6. **[P2]** Add tests (crypto, authz, integration, CLI e2e).
7. **[P2]** Guard against default `MASTER_KEY`/`JWT_SECRET` at startup.
8. **[P3]** Wire frontend Secrets/Environments/API-Keys to the real API; replace hardcoded stats.
9. **[Roadmap]** Implement the documented-but-missing features (orgs, vaults, rotation, webhooks, audit, zero-trust, SDKs, CI/CD).

```

---
*Audit generated from a full read of `src/`, `sentrix-cli/`, `frontend/src/`, `migration/`, `docs/`, and `backend.log`. No code was modified.*
