@echo off
title Personalised Learning System Launcher

echo ======================================================================
echo       Personalised Learning Recommendation System - Launcher
echo ======================================================================
echo.

:: Check Node Modules in Backend
echo [1/3] Checking Backend Dependencies...
cd backend
if not exist "node_modules\" (
    echo Installing backend dependencies. Please wait...
    call npm install
) else (
    echo Backend dependencies found.
)
cd ..

:: Check Node Modules in Frontend
echo.
echo [2/3] Checking Frontend Dependencies...
cd frontend
if not exist "node_modules\" (
    echo Installing frontend dependencies. Please wait...
    call npm install
) else (
    echo Frontend dependencies found.
)
cd ..

:: Start Servers
echo.
echo [3/3] Starting Local Servers...
echo Starting Backend on Port 5055 in a new window...
start "Backend - Node.js" cmd /k "cd backend && title AI Backend Server && npm run dev"


timeout /t 5 /nobreak > nul

echo Starting Frontend on Port 3055 in a new window...
start "Frontend - React" cmd /k "cd frontend && title AI Frontend Server && npm run dev"

echo opening browser to http://localhost:3055 ...
start http://localhost:3055

echo.
echo ======================================================================
echo All systems are booting up!
echo Backend: http://localhost:5055
echo Frontend: http://localhost:3055
echo.
echo If a window closes immediately, look for errors in the terminal.
echo Change to 'cmd /k' keeps the windows open for debugging.
echo ======================================================================
echo.
pause
