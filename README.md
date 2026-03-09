# Sentrix Backend

Sentrix is a high-performance, privacy-first cybersecurity platform backend built with **Rust** and **Actix Web**. It provides secure authentication, role-based access control, and encrypted data storage.

## Features

- **Authentication**: JWT-based auth with unique user claims and roles.
- **Security**: Argon2id password hashing and AES-256-GCM encryption for stored keys.
- **Scalability**: Asynchronous architecture with PostgreSQL (SeaORM) and Redis pooling.
- **Protection**: IP-based rate limiting via Redis.
- **DevOps**: Multi-stage Docker production build and Docker Compose for development.

## Getting Started

### Prerequisites

- Rust (latest stable)
- Docker & Docker Compose
- PostgreSQL & Redis (if running locally without Docker)

### Installation

1. **Clone the repository**:
   ```bash
   git clone <repo-url>
   cd Sentrix
   ```

2. **Setup environment variables**:
   ```bash
   cp .env.example .env
   # Edit .env with your secrets
   ```

3. **Spin up dependencies**:
   ```bash
   docker-compose up -d
   ```

4. **Run migrations**:
   ```bash
   cargo install sea-orm-cli
   sea-orm-cli migrate up
   ```

5. **Start the application**:
   ```bash
   cargo run
   ```

## Project Structure

```text
src/
├── auth/        # JWT logic
├── config/      # Env config loading
├── controllers/ # HTTP handlers
├── crypto/      # hashing & encryption
├── database/    # DB & Redis pools
├── error/       # App error types
├── middleware/  # JWT & Rate Limit
├── models/      # SeaORM Entities
├── routes/      # Routing config
├── services/    # Business logic
└── state/       # App State
```

## API Reference

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/health` | GET | No | Health check |
| `/api/auth/register` | POST | No | Register new user |
| `/api/auth/login` | POST | No | Login (returns JWT) |
| `/api/profile` | GET | Yes | Get user profile |
| `/api/keys` | POST | Yes | Store encrypted key |
| `/api/keys` | GET | Yes | List encrypted keys |
| `/api/keys/{id}` | GET | Yes | Decrypt and retrieve key |

## License

MIT
