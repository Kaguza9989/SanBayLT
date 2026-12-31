@echo off
setlocal
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\verify.ps1"
if errorlevel 1 (echo Check .runtime\verify.txt & exit /b 1)
endlocal
