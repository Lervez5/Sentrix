# Sentrix

Sentrix is a privacy-first secret management platform. It stores encrypted
credentials scoped to projects and environments, and lets developers pull them
into local processes without ever writing them to disk.

The stack is a **Rust (Actix Web)** backend, a **Rust CLI**, and a
**Next.js** dashboard, backed by **PostgreSQL** (SeaORM) and **Redis**.

## Features

- **Authentication**: JWT-based auth with per-user claims (`jti`, `iss`, `aud`, `exp`).
  Login by email or username. Argon2id password hashing, password policy (12+ chars,
  letter + digit, top-password blocklist). Account lockout after 5 failed logins.
- **Verification & reset**: Email verification tokens, forgot/reset password with
  30-minute reset link expiry, change-password while signed in.
- **Refresh tokens & sessions**: Server-side refresh token allow-list with rotation,
  reuse detection, and family revocation. Active-sessions UI with per-session revoke.
- **Auth audit log**: Every auth event is recorded; available at `GET /api/profile/audit-log`
  and rendered in the dashboard.
- **Role enforcement**: Admin-only content writes via the `require_role!` macro.
- **Bootstrap admin**: Provision an initial admin on startup via env.
- **CORS**: Origin allow-list from env; `*` is refused in production.
- **Rate limiting**: Atomic Redis-backed limiter with `Retry-After` headers,
  separate strict limits on `/api/auth/*`.
- **Encrypted secrets**: AES-256-GCM encryption for stored keys, scoped to projects
  and environments.
- **Dashboard**: Next.js 15 console with auth guard, in-memory access token,
  httpOnly refresh cookie, and silent refresh on 401.
- **CLI**: Log in by email or username, then `init`, `pull`, `list`, `set`,
  `remove`, and `run` against the real backend.

## Project Structure

```text
src/                  # Backend (Actix Web, Rust)
sentrix-cli/          # CLI (Rust)
frontend/             # Dashboard (Next.js)
migration/            # Database migrations (SeaORM)
scripts/              # Build & dev scripts (setup.sh, uninstall.sh, test_e2e.sh)
docs/                 # Documentation and developer playbook
```

## Getting Started

### Prerequisites

- Rust (latest stable)
- Node.js + pnpm
- Docker & Docker Compose (recommended for Postgres/Redis)

### Backend

1. Copy and edit the environment file:

   ```bash
   cp .env.example .env
   ```

2. Start Postgres and Redis:

   ```bash
   docker-compose up -d
   ```

3. Run the backend (migrations run automatically on boot):

   ```bash
   cargo run
   ```

### Frontend

```bash
cd frontend
pnpm install
pnpm dev
```

### CLI

```bash
cargo build --release -p sentrix-cli
sudo cp target/release/sentrix-cli /usr/local/bin/sentrix
sentrix login
```

Or use the all-in-one setup script:

```bash
./scripts/setup.sh
```

## Development Tooling

This repo uses **Husky** and **Commitlint** for conventional commits. Install
the root tooling once (this also activates the git hooks):

```bash
pnpm install
```

Commit messages must follow the [Conventional Commits](https://www.conventionalcommits.org/)
format, e.g. `feat: ...`, `fix: ...`, `chore: ...`.

Run `./scripts/test_e2e.sh` to verify the backend persistence flow end to end.

## Authentication API

| Endpoint | Method | Auth | Description |
| --- | --- | --- | --- |
| `/api/auth/register` | POST | no | Register a new user. Sends a verification email. |
| `/api/auth/login` | POST | no | Login by **email or username**. Returns access token (15m) and sets an httpOnly refresh cookie (7d). |
| `/api/auth/refresh` | POST | cookie | Rotate the refresh token; returns a new access token. |
| `/api/auth/logout` | POST | cookie | Revoke the presented refresh token; clear cookie. |
| `/api/auth/verify-email` | POST | token | Consume an email verification token. |
| `/api/auth/resend-verification` | POST | no | Resend the verification email (200 even if user is unknown). |
| `/api/auth/forgot-password` | POST | no | Request a 30-minute password-reset email (200 even if user is unknown). |
| `/api/auth/reset-password` | POST | token | Consume a reset token and set a new password; revokes all sessions. |
| `/api/change-password` | POST | bearer | Change the password while signed in; revokes all sessions. |
| `/api/sessions` | GET | bearer | List active sessions for the current user. |
| `/api/sessions/{id}` | DELETE | bearer | Revoke a specific session. |
| `/api/profile` | GET | bearer | Current user profile (no `password_hash`). |
| `/api/profile/audit-log` | GET | bearer | Recent auth events for the current user. |

Tokens are JWTs (HS256) with claims `{ sub, role, iss, aud, exp, iat, jti }` and are
validated for issuer, audience, and signature on every request.

## License

MIT
