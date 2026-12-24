@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js 24 or newer is required for the full edition.
  echo You can open offline.html without installing anything.
  pause
  exit /b 1
)
node -e "if (+process.versions.node.split('.')[0] ^< 24) process.exit(1)"
if errorlevel 1 (
  echo Please use Node.js 24 or newer, or open offline.html.
  pause
  exit /b 1
)
echo Starting Patisserie Pro AI. Keep this window open.
start "" /b cmd /c "timeout /t 2 /nobreak >nul & start http://127.0.0.1:3000"
node --env-file-if-exists=.env server.mjs
pause
