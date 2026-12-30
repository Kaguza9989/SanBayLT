@echo off
setlocal
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\local.ps1" start
if errorlevel 1 (echo AeroLink failed to start. Check .runtime logs. & pause & exit /b 1)
endlocal
