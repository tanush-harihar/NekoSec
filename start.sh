#!/usr/bin/env bash
# CyberSec Toolkit — one-command launcher for Mac/Linux
# Installs dependencies (first run only) and starts backend + frontend.

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$SCRIPT_DIR/backend"
FRONTEND_DIR="$SCRIPT_DIR/frontend"

echo "=================================="
echo "  CyberSec Toolkit — Launcher"
echo "=================================="

# ── Checks ──────────────────────────────────────────────
command -v python3 >/dev/null 2>&1 || { echo "ERROR: python3 not found. Install Python 3.9+ first."; exit 1; }
command -v node >/dev/null 2>&1 || { echo "ERROR: node not found. Install Node.js 18+ first."; exit 1; }
command -v npm >/dev/null 2>&1 || { echo "ERROR: npm not found. Install Node.js (includes npm) first."; exit 1; }

# ── Backend setup ───────────────────────────────────────
echo ""
echo "[1/4] Setting up backend..."
cd "$BACKEND_DIR"
if [ ! -d "venv" ]; then
  python3 -m venv venv
fi
source venv/bin/activate
pip install -q -r requirements.txt
echo "      Backend dependencies ready."

# ── Start backend in background ────────────────────────
echo "[2/4] Starting backend on http://127.0.0.1:8000 ..."
python main.py > "$SCRIPT_DIR/backend.log" 2>&1 &
BACKEND_PID=$!
echo "      Backend PID: $BACKEND_PID (logs: backend.log)"

# Give backend a moment to boot
sleep 2

# ── Frontend setup ──────────────────────────────────────
echo "[3/4] Setting up frontend..."
cd "$FRONTEND_DIR"
if [ ! -d "node_modules" ]; then
  npm install --silent
fi
echo "      Frontend dependencies ready."

# ── Cleanup on exit ─────────────────────────────────────
cleanup() {
  echo ""
  echo "Shutting down backend (PID $BACKEND_PID)..."
  kill "$BACKEND_PID" 2>/dev/null || true
  exit 0
}
trap cleanup INT TERM

# ── Start frontend ──────────────────────────────────────
echo "[4/4] Starting frontend on http://localhost:5173 ..."
echo ""
echo "=================================="
echo "  Ready! Opening in your browser."
echo "  Press Ctrl+C to stop everything."
echo "=================================="
echo ""

# Try to open the browser (best-effort, ignore failure)
( sleep 3 && (xdg-open http://localhost:5173 2>/dev/null || open http://localhost:5173 2>/dev/null || true) ) &

npm run dev

cleanup
