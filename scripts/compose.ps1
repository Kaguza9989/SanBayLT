param([ValidateSet('up','down','config')][string]$Action='up')
$ErrorActionPreference='Stop'
Set-Location (Split-Path -Parent $PSScriptRoot)
New-Item -ItemType Directory -Force .runtime | Out-Null
if(!(Test-Path .runtime/compose.env)){
 $secret=[guid]::NewGuid().ToString('N')+[guid]::NewGuid().ToString('N')
 "POSTGRES_PASSWORD=$secret" | Set-Content -Encoding ascii .runtime/compose.env
}
switch($Action){
 'up'{docker compose --env-file .runtime/compose.env up -d --build}
 'down'{docker compose --env-file .runtime/compose.env down}
 'config'{docker compose --env-file .runtime/compose.env config --quiet}
}
exit $LASTEXITCODE
