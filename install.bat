@echo off
title NekoSec Installer
setlocal enabledelayedexpansion

echo.
echo  ==========================================
echo    NekoSec -- Windows Installer
echo  ==========================================
echo.

set "INSTALL_DIR=%USERPROFILE%\NekoSec"
set "SCRIPT_DIR=%~dp0"

REM ── Check Python ────────────────────────────────────
where python >nul 2>&1
if errorlevel 1 (
    echo  [ERROR] Python not found.
    echo  Install Python 3.9+ from https://www.python.org/downloads/
    echo  Check "Add Python to PATH" during install.
    echo.
    pause & exit /b 1
)
for /f "tokens=*" %%v in ('python --version 2^>^&1') do echo  [OK] Found %%v

REM ── Check Node ──────────────────────────────────────
where node >nul 2>&1
if errorlevel 1 (
    echo  [ERROR] Node.js not found. Install from https://nodejs.org/
    echo.
    pause & exit /b 1
)
for /f "tokens=*" %%v in ('node --version 2^>^&1') do echo  [OK] Found Node.js %%v

where npm >nul 2>&1
if errorlevel 1 (
    echo  [ERROR] npm not found. Reinstall Node.js from https://nodejs.org/
    pause & exit /b 1
)
echo  [OK] Found npm

echo.
echo  Installing to: %INSTALL_DIR%
echo.

REM ── Copy files ──────────────────────────────────────
echo  [1/5] Copying files...
if exist "%INSTALL_DIR%" rmdir /s /q "%INSTALL_DIR%"
xcopy /e /i /q "%SCRIPT_DIR%." "%INSTALL_DIR%" >nul
echo        Files copied.

REM ── Backend venv + deps ─────────────────────────────
echo  [2/5] Setting up Python backend...
cd /d "%INSTALL_DIR%\backend"
if not exist venv python -m venv venv
call venv\Scripts\activate.bat
pip install -q -r requirements.txt
if errorlevel 1 (
    echo  [ERROR] pip install failed.
    pause & exit /b 1
)
echo        Backend ready.

REM ── Frontend npm install ─────────────────────────────
echo  [3/5] Installing frontend dependencies...
cd /d "%INSTALL_DIR%\frontend"
call npm install --silent
if errorlevel 1 (
    echo  [ERROR] npm install failed.
    pause & exit /b 1
)
echo        Frontend ready.

REM ── Desktop shortcut via temp .ps1 ──────────────────
echo  [4/5] Creating Desktop shortcut...
set "SHORTCUT=%USERPROFILE%\Desktop\NekoSec.lnk"
set "TARGET=%INSTALL_DIR%\launch_toolkit.bat"
set "PS1=%TEMP%\nekosec_shortcut.ps1"

(
    echo $ws = New-Object -ComObject WScript.Shell
    echo $s = $ws.CreateShortcut('%SHORTCUT%')
    echo $s.TargetPath = '%TARGET%'
    echo $s.WorkingDirectory = '%INSTALL_DIR%'
    echo $s.Description = 'NekoSec Security Toolkit'
    echo $s.Save()
) > "%PS1%"

powershell -NoProfile -ExecutionPolicy Bypass -File "%PS1%"
del "%PS1%" >nul 2>&1

if exist "%SHORTCUT%" (
    echo        Desktop shortcut created.
) else (
    echo        [WARN] Shortcut creation failed. Run launch_toolkit.bat directly from %INSTALL_DIR%
)

REM ── Start Menu via temp .ps1 ────────────────────────
echo  [5/5] Adding to Start Menu...
set "STARTMENU=%APPDATA%\Microsoft\Windows\Start Menu\Programs\NekoSec.lnk"
set "PS1=%TEMP%\nekosec_startmenu.ps1"

(
    echo $ws = New-Object -ComObject WScript.Shell
    echo $s = $ws.CreateShortcut('%STARTMENU%')
    echo $s.TargetPath = '%TARGET%'
    echo $s.WorkingDirectory = '%INSTALL_DIR%'
    echo $s.Description = 'NekoSec Security Toolkit'
    echo $s.Save()
) > "%PS1%"

powershell -NoProfile -ExecutionPolicy Bypass -File "%PS1%"
del "%PS1%" >nul 2>&1

if exist "%STARTMENU%" (
    echo        Start Menu entry added.
) else (
    echo        [WARN] Start Menu entry failed. Desktop shortcut still works.
)

echo.
echo  ==========================================
echo    Installation complete!
echo.
echo    Launch anytime:
echo      Desktop  -- NekoSec shortcut
echo      Start    -- NekoSec in Start Menu
echo      Manual   -- %INSTALL_DIR%\launch_toolkit.bat
echo  ==========================================
echo.
pause
