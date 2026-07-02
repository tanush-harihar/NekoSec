@echo off
title CyberSec Toolkit Launcher

echo Starting CyberSec Toolkit...
echo.

cd backend || goto error

if not exist venv (
    echo Creating virtual environment...
    python -m venv venv
)

call venv\Scripts\activate.bat

echo Installing Python packages...
pip install -r requirements.txt

echo Starting backend...
start "Backend" cmd /k "call venv\Scripts\activate.bat && python main.py"



cd ..

timeout /t 3 >nul

cd frontend || goto error

if not exist node_modules (
    echo Installing Node packages...
    npm install
)

echo Starting frontend...
start "Frontend" cmd /k "npm run dev"
timeout /t 5 >nul
start http://localhost:5173
echo.
echo Done!
pause
exit

:error
echo.
echo Something went wrong.
pause

