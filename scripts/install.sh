#!/usr/bin/env bash
# Sentrix one-line installer.
#
# Usage:   curl -fsSL https://sentrix.dev/install.sh | sh
# Or:      ./scripts/install.sh
#
# This installs the `sentrix` CLI to ~/.sentrix/bin and adds it to your PATH
# in the current shell. The CLI is a single static binary; it talks to a
# Sentrix server (hosted at sentrix.dev, or one you self-host) over HTTPS.
#
# Nothing else is installed. There is no bundled server, no daemon, no
# background process, no database. The CLI is yours; the server is wherever
# you point it.

set -euo pipefail

# ---------------------------------------------------------------------------
# Pretty output helpers
# ---------------------------------------------------------------------------
if [[ -t 1 ]]; then
    C_RESET=$'\033[0m'
    C_BOLD=$'\033[1m'
    C_DIM=$'\033[2m'
    C_GREEN=$'\033[32m'
    C_CYAN=$'\033[36m'
    C_YELLOW=$'\033[33m'
    C_RED=$'\033[31m'
else
    C_RESET=""; C_BOLD=""; C_DIM=""; C_GREEN=""; C_CYAN=""; C_YELLOW=""; C_RED=""
fi

info()  { printf "%b\n" "${C_CYAN}▸${C_RESET} $*"; }
ok()    { printf "%b\n" "${C_GREEN}✓${C_RESET} $*"; }
warn()  { printf "%b\n" "${C_YELLOW}!${C_RESET} $*"; }
fail()  { printf "%b\n" "${C_RED}✗${C_RESET} $*" >&2; exit 1; }
header(){ printf "\n%b\n" "${C_BOLD}${C_CYAN}$*${C_RESET}"; }

[[ "${BASH_VERSION:-}" ]] || fail "Sentrix installer needs bash."

# ---------------------------------------------------------------------------
# Detect platform
# ---------------------------------------------------------------------------
OS=$(uname -s | tr '[:upper:]' '[:lower:]')
ARCH=$(uname -m)
case "$ARCH" in
    x86_64|amd64)   ARCH="x86_64" ;;
    aarch64|arm64)  ARCH="aarch64" ;;
    *) fail "Unsupported architecture: $ARCH" ;;
esac
case "$OS" in
    linux|darwin|windows) ;;
    *) fail "Unsupported OS: $OS" ;;
esac

EXT=""
[[ "$OS" == "windows" ]] && EXT=".exe"

info "Detected ${OS}/${ARCH}."

# ---------------------------------------------------------------------------
# Install location
# ---------------------------------------------------------------------------
SENTRIX_HOME="${SENTRIX_HOME:-$HOME/.sentrix}"
BIN_DIR="$SENTRIX_HOME/bin"
mkdir -p "$BIN_DIR"

# ---------------------------------------------------------------------------
# Download the CLI
# ---------------------------------------------------------------------------
RELEASES_BASE="${SENTRIX_RELEASES_BASE:-https://github.com/sentrix/sentrix/releases/latest/download}"
SENTRIX_VERSION="${SENTRIX_VERSION:-latest}"
CLI_URL="$RELEASES_BASE/sentrix-${OS}-${ARCH}${EXT}"

download() {
    local url="$1"
    local dest="$2"
    if command -v curl >/dev/null 2>&1; then
        curl -fsSL --retry 3 -o "$dest" "$url"
    elif command -v wget >/dev/null 2>&1; then
        wget -q --tries=3 -O "$dest" "$url"
    else
        fail "Neither curl nor wget is available. Install one and re-run."
    fi
}

info "Downloading Sentrix CLI..."
if ! download "$CLI_URL" "$BIN_DIR/sentrix${EXT}"; then
    fail "Could not download the Sentrix binary from $CLI_URL

  Set SENTRIX_RELEASES_BASE to a different release server, or
  build from source:  cargo install --path sentrix-cli"
fi
chmod +x "$BIN_DIR/sentrix${EXT}"
ok "Installed $BIN_DIR/sentrix${EXT}"

# ---------------------------------------------------------------------------
# Verify it actually runs
# ---------------------------------------------------------------------------
if ! "$BIN_DIR/sentrix${EXT}" --version >/dev/null 2>&1; then
    fail "The downloaded binary did not run on this machine. Your platform may not be published yet."
fi
VERSION_OUTPUT=$("$BIN_DIR/sentrix${EXT}" --version 2>&1 || true)
ok "$VERSION_OUTPUT"

# ---------------------------------------------------------------------------
# PATH guidance
# ---------------------------------------------------------------------------
export PATH="$BIN_DIR:$PATH"

# Detect shell rc file
SHELL_NAME=$(basename "${SHELL:-/bin/bash}")
case "$SHELL_NAME" in
    zsh)  RC="$HOME/.zshrc" ;;
    fish) RC="$HOME/.config/fish/config.fish" ;;
    *)    RC="$HOME/.bashrc" ;;
esac

if [[ ":$PATH:" != *":$BIN_DIR:"* && -z "${SENTRIX_SUPPRESS_PATH_HINT:-}" ]]; then
    printf "\n"
    printf "%b\n" "${C_BOLD}Add Sentrix to your PATH${C_RESET}"
    if [[ "$SHELL_NAME" == "fish" ]]; then
        printf "%b\n" "${C_DIM}  fish_add_path $BIN_DIR${C_RESET}"
    else
        printf "%b\n" "${C_DIM}  echo 'export PATH=\"\$HOME/.sentrix/bin:\$PATH\"' >> $RC${C_RESET}"
        printf "%b\n" "${C_DIM}  source $RC${C_RESET}"
    fi
fi

# ---------------------------------------------------------------------------
# Next steps
# ---------------------------------------------------------------------------
header "Sentrix is installed."
printf "%b\n" "${C_DIM}Location:    ${C_RESET}$BIN_DIR/sentrix"
printf "%b\n" "${C_DIM}Server:      ${C_RESET}SENTRIX_API_URL  (default: https://api.sentrix.dev/api)"
printf "\n"
printf "%b\n" "${C_BOLD}Next${C_RESET}"
printf "%b\n" "${C_DIM}  sentrix login        # authenticate this machine${C_RESET}"
printf "%b\n" "${C_DIM}  sentrix init         # link this directory to a project${C_RESET}"
printf "%b\n" "${C_DIM}  sentrix set FOO bar  # encrypt and store a secret${C_RESET}"
printf "\n"
printf "Run \`%b%s help\`%b to see every command.\n" "$C_BOLD" "sentrix" "$C_RESET"
