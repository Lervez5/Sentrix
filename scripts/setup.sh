#!/bin/bash

# Sentrix Full-Stack Setup & Local Verification Script
# This script builds the backend, frontend, and CLI for local production testing.

set -e

# Always run from the workspace root, regardless of where the script is invoked from.
cd "$(dirname "$0")/.." || exit 1

echo "🚀 Starting Sentrix Production-Ready Setup..."

# 1. Backend Building
echo "📦 Building Sentrix Backend (Rust)..."
cargo build --release
echo "✅ Backend built. Binary at target/release/Sentrix"

# 2. CLI Building
echo "🛠️ Building Sentrix CLI (Rust)..."
cargo build --release -p sentrix-cli
echo "✅ CLI built. Binary at target/release/sentrix-cli"

# 3. Frontend Building
echo "🍱 Building Sentrix Frontend (Next.js)..."
cd frontend
pnpm install
pnpm build
cd ..
echo "✅ Frontend built. Ready for 'pnpm start'."

# 4. Success Summary
echo ""
echo "💎 SENTRIX SUCCESS MODE IS READY!"
echo "-----------------------------------"
echo "Backend:  ./target/release/Sentrix"
echo "CLI:      ./target/release/sentrix-cli"
echo "Frontend: cd frontend && pnpm start"
echo "-----------------------------------"
echo "To install the CLI: sudo cp target/release/sentrix-cli /usr/local/bin/sentrix"
