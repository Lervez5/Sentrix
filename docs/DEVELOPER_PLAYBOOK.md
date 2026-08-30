# Sentrix Developer Playbook 📘

Welcome to the Sentrix Engineering Team. This document provides the exact procedure to test the platform end-to-end, from installation to production-ready secret management.

## 🚀 1. The "Zero-to-Hero" Setup
Run the master setup script to build the entire workspace (Backend, CLI, and Frontend).

```bash
chmod +x ./scripts/setup.sh
./scripts/setup.sh
```

## 📡 2. Infrastructure Boot
Open three terminal windows (or multiplexers) to start the ecosystem:

1.  **Backend (Port 8080)**: `cargo run`
2.  **Frontend (Port 3000)**: `cd frontend && pnpm dev`
3.  **CLI Installation**: `sudo cp target/release/sentrix-cli /usr/local/bin/sentrix`

## 🧪 3. The End-to-End Testing Suite

### Phase A: Authentication & Persistence
Verify that the CLI can securely authenticate and store data in the backend.

```bash
# 1. Login (Interactive)
sentrix login

# 2. Check ~/.sentrix/config.json
cat ~/.sentrix/config.json
```

### Phase B: Project Mapping
Link your local environment to a cloud-based Project ID.

```bash
# 1. Initialize
sentrix init

# 2. Verify .sentrix.json
cat .sentrix.json
```

### Phase C: Secret Injection (The "Pull" Test)
The most critical test: fetching encrypted secrets and converting them to a local environment.

```bash
# 1. Pull secrets
sentrix pull

# 2. Verify .env file creation
ls -a .env
cat .env
```

### Phase D: "Zero-Disk" Execution
Ensure secrets can be injected into a live process without ever writing them to disk.

```bash
sentrix run -- printenv | grep DATABASE_URL
```

---

## 🏗️ 4. Submitting Changes

-   **Documentation**: If you change a CLI command, update `docs/cli.mdx`.
-   **Backend**: If you add a new service, update `src/services/`.
-   **Frontend**: Ensure `pnpm lint` and `pnpm build` pass before pushing.

## 🧹 5. Complete Wipe
To completely uninstall the environment and its configuration:

```bash
chmod +x ./scripts/uninstall.sh
./scripts/uninstall.sh
```

**Happy Hacking! 💎🏆**
