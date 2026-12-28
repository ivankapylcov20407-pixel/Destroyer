@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
 echo Node.js not found. Install Node.js LTS and try again.
 pause
 exit /b 1
)
if not exist "node_modules\ws\package.json" (
 where npm >nul 2>nul
 if errorlevel 1 (
  echo npm not found. Install Node.js LTS and try again.
  pause
  exit /b 1
 )
 call npm install --include=dev
 if errorlevel 1 (
  echo Installation failed. Send the last npm error lines.
  pause
  exit /b 1
 )
)
if exist "node_modules\.bin\vite.cmd" (
 call npm run build
) else (
 node tools/build-standalone.mjs
)
if errorlevel 1 (
 echo Build failed. Send the last error lines.
 pause
 exit /b 1
)
node tools/serve-game.mjs --open
pause
