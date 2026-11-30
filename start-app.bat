@echo off
title Gourmet Feast Digital Menu Launcher
echo ========================================================
echo   Launching Gourmet Feast Smart Digital Menu & POS
echo ========================================================
echo Starting Backend API on port 5000...
start "GourmetFeast Backend" cmd /k "cd /d "%~dp0backend" && node server.js"
echo Starting Frontend on port 3000...
start "GourmetFeast Frontend" cmd /k "cd /d "%~dp0frontend" && npx vite --host 0.0.0.0 --port 3000"
timeout /t 3 /nobreak >nul
echo Opening in default browser...
start http://localhost:3000
echo.
echo Application is running!
echo Frontend: http://localhost:3000
echo Backend:  http://localhost:5000
echo ========================================================
