@echo off
REM Multiplayer Coding Battle - Setup Script for Windows

echo.
echo ============================================
echo  Multiplayer Coding Battle - Setup Script
echo ============================================
echo.

REM Check if Docker is running
echo Checking Docker...
docker ps >nul 2>&1
if errorlevel 1 (
    echo Error: Docker is not running. Please start Docker and try again.
    pause
    exit /b 1
)

REM Start services
echo.
echo Starting PostgreSQL and Redis...
call docker-compose up -d

REM Wait for services
echo.
echo Waiting for services to start...
timeout /t 3 /nobreak

REM Install dependencies
echo.
echo Installing dependencies...
call npm install

echo Installing client dependencies...
cd client
call npm install
cd ..

REM Initialize database
echo.
echo Initializing database...
docker exec -i multicoding_postgres psql -U user -d coding_battle < db_schema.sql >nul 2>&1

echo.
echo ============================================
echo  Setup Complete!
echo ============================================
echo.
echo To start the platform:
echo.
echo Terminal 1 - Backend:
echo   npm run dev:server
echo.
echo Terminal 2 - Frontend:
echo   cd client ^&^& npm run dev
echo.
echo Then open: http://localhost:5173
echo.
pause
