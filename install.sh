#!/usr/bin/env bash
# CyberSec Toolkit — Mac/Linux Installer
# Copies files to ~/CyberSecToolkit, installs all deps, and creates a launch alias.

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
INSTALL_DIR="$HOME/CyberSecToolkit"
SHELL_RC=""

echo ""
echo "  =========================================="
echo "    CyberSec Toolkit — Mac/Linux Installer"
echo "  =========================================="
echo ""

# ── Detect shell config file ──────────────────────────
if [ -f "$HOME/.zshrc" ]; then
    SHELL_RC="$HOME/.zshrc"
elif [ -f "$HOME/.bashrc" ]; then
    SHELL_RC="$HOME/.bashrc"
elif [ -f "$HOME/.bash_profile" ]; then
    SHELL_RC="$HOME/.bash_profile"
fi

# ── Check Python ─────────────────────────────────────
if ! command -v python3 &>/dev/null; then
    echo "  [ERROR] python3 not found."
    echo "  Install Python 3.9+ from https://www.python.org/downloads/"
    exit 1
fi
echo "  [OK] Found $(python3 --version)"

# ── Check Node ───────────────────────────────────────
if ! command -v node &>/dev/null; then
    echo "  [ERROR] Node.js not found."
    echo "  Install Node.js 18+ from https://nodejs.org/"
    exit 1
fi
echo "  [OK] Found Node.js $(node --version)"

# ── Check npm ────────────────────────────────────────
if ! command -v npm &>/dev/null; then
    echo "  [ERROR] npm not found. Reinstall Node.js from https://nodejs.org/"
    exit 1
fi
echo "  [OK] Found npm"

echo ""
echo "  Installing to: $INSTALL_DIR"
echo ""

# ── Copy files ───────────────────────────────────────
echo "  [1/5] Copying files..."
if [ -d "$INSTALL_DIR" ]; then
    echo "         Removing old installation..."
    rm -rf "$INSTALL_DIR"
fi
cp -r "$SCRIPT_DIR" "$INSTALL_DIR"
echo "         Files copied."

# ── Backend venv + deps ──────────────────────────────
echo "  [2/5] Setting up Python backend..."
cd "$INSTALL_DIR/backend"
python3 -m venv venv
source venv/bin/activate
pip install -q -r requirements.txt
deactivate
echo "         Backend ready."

# ── Frontend npm install ──────────────────────────────
echo "  [3/5] Installing frontend dependencies..."
cd "$INSTALL_DIR/frontend"
npm install --silent
echo "         Frontend ready."

# ── Make launch scripts executable ───────────────────
echo "  [4/5] Setting permissions..."
chmod +x "$INSTALL_DIR/run.sh"
chmod +x "$INSTALL_DIR/install.sh"
echo "         Done."

# ── Add shell alias ───────────────────────────────────
echo "  [5/5] Adding shell alias 'cybersec'..."
ALIAS_LINE="alias cybersec='bash $INSTALL_DIR/run.sh'"

if [ -n "$SHELL_RC" ]; then
    # Remove old alias if it exists
    grep -v "alias cybersec=" "$SHELL_RC" > /tmp/rc_clean && mv /tmp/rc_clean "$SHELL_RC" 2>/dev/null || true
    echo "" >> "$SHELL_RC"
    echo "# CyberSec Toolkit" >> "$SHELL_RC"
    echo "$ALIAS_LINE" >> "$SHELL_RC"
    echo "         Alias added to $SHELL_RC"
    echo "         After install, run: source $SHELL_RC"
else
    echo "         [WARN] Could not detect shell config file."
    echo "         Add this manually to your .bashrc / .zshrc:"
    echo "         $ALIAS_LINE"
fi

# ── macOS: create .command launcher (double-clickable) ──
if [[ "$OSTYPE" == "darwin"* ]]; then
    LAUNCHER="$HOME/Desktop/CyberSec Toolkit.command"
    echo "#!/bin/bash" > "$LAUNCHER"
    echo "bash \"$INSTALL_DIR/run.sh\"" >> "$LAUNCHER"
    chmod +x "$LAUNCHER"
    echo "         macOS: Desktop launcher created (double-click to run)."
fi

echo ""
echo "  =========================================="
echo "    Installation complete!"
echo ""
echo "    Launch anytime:"
if [ -n "$SHELL_RC" ]; then
echo "      Terminal : cybersec  (after restarting terminal)"
fi
if [[ "$OSTYPE" == "darwin"* ]]; then
echo "      Desktop  : 'CyberSec Toolkit' on your Desktop"
fi
echo "      Manual   : bash $INSTALL_DIR/run.sh"
echo "  =========================================="
echo ""
