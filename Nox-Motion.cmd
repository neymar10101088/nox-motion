@echo off
setlocal
cd /d "%~dp0"
title Nox Motion
if not exist "node_modules\tsx\package.json" (
  echo Nox Motion
  echo Install Node.js 22.14+ and run "npm ci" in this folder first.
  echo See README.md for setup.
  pause
  exit /b 1
)
call npm.cmd run dev -- --open
if errorlevel 1 pause
