$ErrorActionPreference='Stop'
Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
if(!(Test-Path .venv\Scripts\python.exe)){throw 'Run START.bat then STOP.bat once before QA.'}
if(Get-NetTCPConnection -State Listen -LocalPort 3000,8100,55433 -ErrorAction SilentlyContinue){
 throw 'Port in use. Stop the correct TerraWing instance with STOP.bat first.'
}
$env:AEROLINK_QA='1'
$env:AEROLINK_STAGING='0'
$env:PYTHONUTF8='1'
$env:NEXT_TELEMETRY_DISABLED='1'
function Assert-TerraWingCheck([string]$Name) {
 if ($LASTEXITCODE -ne 0) {throw "$Name failed ($LASTEXITCODE)"}
}
Start-Transcript -Path .runtime\verify.txt | Out-Null
try {
 & .venv\Scripts\ruff.exe check backend tests research scripts deploy --exclude node_modules
 Assert-TerraWingCheck 'ruff'
 & .venv\Scripts\python.exe -m pytest -q tests
 Assert-TerraWingCheck 'pytest'
 npm.cmd run lint --prefix frontend
 Assert-TerraWingCheck 'ESLint'
 npm.cmd run build --prefix frontend
 Assert-TerraWingCheck 'build'
 npm.cmd run typecheck --prefix frontend
 Assert-TerraWingCheck 'TypeScript'
 try {
  & .\scripts\local.ps1 start
  Assert-TerraWingCheck 'QA'
  & .venv\Scripts\python.exe -X utf8 scripts\smoke.py
  Assert-TerraWingCheck 'smoke'
  npm.cmd test --prefix frontend
  Assert-TerraWingCheck 'Playwright'
 } finally {
  & .\STOP.bat
 }
 Write-Host 'TerraWing QA complete. Run START.bat to reopen the local app.'
} finally { Stop-Transcript | Out-Null }
