@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>&1
if errorlevel 1 (
  echo For the data feed, install Node.js 22.13 or newer from https://nodejs.org/
  echo You can also open Pulseframe.html directly for offline practice.
  pause
  exit /b 1
)
node.exe local\server.mjs --open
if errorlevel 1 pause

