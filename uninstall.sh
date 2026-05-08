#!/bin/bash

# Sentrix CLI Uninstaller
# This script removes the sentrix binary and the configuration directory.

echo "🧹 Starting Sentrix Uninstallation..."

# 1. Remove Config Directory
CONFIG_DIR="$HOME/.config/sentrix"
if [ -d "$CONFIG_DIR" ]; then
    echo "🗑️  Removing configuration directory: $CONFIG_DIR"
    rm -rf "$CONFIG_DIR"
fi

# 2. Remove Binary
BINARY_PATH="/usr/local/bin/sentrix"
if [ -f "$BINARY_PATH" ]; then
    echo "🗑️  Removing binary: $BINARY_PATH"
    sudo rm "$BINARY_PATH"
fi

echo "✅ Sentrix has been successfully uninstalled from your system."
