# Sentrix

Sentrix is a privacy-first secret management platform. It stores encrypted
credentials scoped to projects and environments, and lets developers pull them
into local processes without ever writing them to disk.

The stack is a **Rust (Actix Web)** backend, a **Rust CLI**, and a
**Next.js** dashboard, backed by **PostgreSQL** (SeaORM) and **Redis**.

## Features

- **Authentication**: JWT-based auth with per-user claims and roles.
- **Encryption**: Argon2id password hashing and AES-256-GCM for stored secrets.
- **Organization**: Secrets are isolated into Projects and Environments.
- **CLI**: Log in, initialize a project, pull secrets into a `.env`, set/list/remove
  secrets, and run a process with secrets injected as environment variables.
- **Dashboard**: Manage projects, environments, and secrets from a web UI with
  live usage stats.
- **Rate limiting**: IP-based limiting via Redis.
- **DevOps**: Multi-stage Docker build and Docker Compose for local development.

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

## License

MIT
