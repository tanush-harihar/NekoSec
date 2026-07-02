@echo off
setlocal enabledelayedexpansion

echo ==================================
echo   CyberSec Toolkit - Launcher
echo ==================================

set "SCRIPT_DIR=%~dp0"
set "BACKEND_DIR=%SCRIPT_DIR%backend"
set "FRONTEND_DIR=%SCRIPT_DIR%frontend"

REM ── Checks ──────────────────────────────────────────
where python >nul 2>&1
if errorlevel 1 (
    echo ERROR: python not found. Install Python 3.9+ first and ensure it's on PATH.
    pause
    exit /b 1
)
where node >nul 2>&1
if errorlevel 1 (
    echo ERROR: node not found. Install Node.js 18+ first.
    pause
    exit /b 1
)
where npm >nul 2>&1
if errorlevel 1 (
    echo ERROR: npm not found. Install Node.js ^(includes npm^) first.
    pause
    exit /b 1
)

REM ── Backend setup ───────────────────────────────────
echo.
echo [1/4] Setting up backend...
cd /d "%BACKEND_DIR%"
if not exist venv (
    python -m venv venv
)
call venv\Scripts\activate.bat
pip install -q -r requirements.txt
echo       Backend dependencies ready.

REM ── Start backend in a new window ───────────────────
echo [2/4] Starting backend on http://127.0.0.1:8000 ...
start "CyberSec Backend" cmd /k "cd /d %BACKEND_DIR% && call venv\Scripts\activate.bat && python main.py"

timeout /t 3 /nobreak >nul

REM ── Frontend setup ───────────────────────────────────
echo [3/4] Setting up frontend...
cd /d "%FRONTEND_DIR%"
if not exist node_modules (
    call npm install
)
echo       Frontend dependencies ready.

REM ── Start frontend ───────────────────────────────────
echo [4/4] Starting frontend on http://localhost:5173 ...
echo.
echo ==================================
echo   Ready! Opening in your browser.
echo   Close both windows to stop everything.
echo ==================================
echo.

start "" http://localhost:5173
call npm run dev

endlocal
