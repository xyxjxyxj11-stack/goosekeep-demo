@echo off
setlocal
cd /d "%~dp0"
set "RUNTIME=node.exe"
if exist "%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe" set "RUNTIME=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"
"%RUNTIME%" -e "require('node:sqlite')" >nul 2>&1
if errorlevel 1 (
  echo Install Node.js 22.13 or later to use multiplayer, or open index.html to play offline.
  pause
  exit /b 1
)
echo Open the displayed URL in your browser. Ctrl+C stops the server.
if not defined PORT set PORT=8787
echo To display QR codes open http://127.0.0.1:%PORT%/join
"%RUNTIME%" server.cjs --lan --open
if errorlevel 1 pause
