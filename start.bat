@echo off
SETLOCAL
echo ==========================================
echo   HANDSHAKE MANAGER: STARTUP SEQUENCE
echo ==========================================

:: Check if node_modules exists
if not exist node_modules (
    echo [SYSTEM] node_modules not found. Initiating dependency sync...
    call npm install --legacy-peer-deps
    if %ERRORLEVEL% NEQ 0 (
        echo [ERROR] Dependency sync failed. Please check your internet connection.
        pause
        exit /b %ERRORLEVEL%
    )
)

echo [SYSTEM] Launching Orbital Command Center...
call npm run dev
ENDLOCAL