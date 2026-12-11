@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Please install Node.js 22 LTS or later from https://nodejs.org then run this file again.
  pause
  exit /b 1
)
node scripts\local.mjs
if errorlevel 1 pause
