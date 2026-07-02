#!/bin/bash

echo "=================================="
echo "      CyberSec Toolkit"
echo "=================================="

# Stop script if any command fails
set -e

cleanup() {
    echo ""
    echo "Stopping CyberSec Toolkit..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    exit
}

trap cleanup SIGINT SIGTERM

echo "[1/2] Starting Backend..."

cd backend

if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
fi

source venv/bin/activate

pip install -r requirements.txt >/dev/null

python main.py &
BACKEND_PID=$!

cd ..

echo "Waiting for backend..."
sleep 3

echo "[2/2] Starting Frontend..."

cd frontend

if [ ! -d "node_modules" ]; then
    npm install
fi

npm run dev &
FRONTEND_PID=$!

cd ..

echo ""
echo "=================================="
echo "Backend  : http://127.0.0.1:8000"
echo "Frontend : http://localhost:5173"
echo "Press Ctrl+C to stop"
echo "=================================="

wait
timeout /t 5 >nul
start http://localhost:5173