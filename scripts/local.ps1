param([ValidateSet("start","stop","database","api")][string]$Action="start")
$ErrorActionPreference="Stop"
$root=Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $root
$run=Join-Path $root '.runtime'
$installState=$run
$pgPort=55432
$stage=$env:AEROLINK_STAGING -eq '1'
if($stage){
 if($env:AEROLINK_QA -eq '1'){throw 'Choose QA or staging, never both.'}
 $run=Join-Path $run 'stage45'
}elseif($env:AEROLINK_QA -eq '1'){
 $run=Join-Path $run 'competition-qa'
 $pgPort=55433
 Write-Host 'TerraWing QA | isolated synthetic database on 55433'
}
$pgBin=Join-Path $PSScriptRoot 'node_modules\@embedded-postgres\windows-x64\native\bin'
$python=Join-Path $root '.venv\Scripts\python.exe'
$database=Join-Path $run 'pgdata'
$pgctl=Join-Path $pgBin 'pg_ctl.exe'
$pass=Join-Path $run 'pgpass'
New-Item -ItemType Directory -Path $run -Force | Out-Null
$env:NEXT_TELEMETRY_DISABLED='1'
$env:PYTHONUTF8='1'
function Assert-Success([string]$task){if($LASTEXITCODE -ne 0){throw "$task failed ($LASTEXITCODE)"}}
function Get-ProjectProcess([string]$Name){
 $file=Join-Path $run "$Name.pid"
 if(Test-Path $file){
  $values=Get-Content -LiteralPath $file
  $proc=Get-Process -Id ([int]$values[0]) -ErrorAction SilentlyContinue
  if($proc -and $proc.StartTime.ToUniversalTime().Ticks -eq [long]$values[1]){return $proc}
 }
}
function Start-ProjectProcess([string]$Name,[string]$Path,[string]$Arguments,[string]$Folder,[int]$Port){
 if(Get-ProjectProcess $Name){return}
 if(Get-NetTCPConnection -State Listen -LocalPort $Port -ErrorAction SilentlyContinue){throw "Port $Port already in use; no other project was stopped."}
 $proc=Start-Process -FilePath $Path -ArgumentList $Arguments -WindowStyle Hidden -WorkingDirectory $Folder -PassThru -RedirectStandardError "$run\$Name.err" -RedirectStandardOutput "$run\$Name.log"
 @($proc.Id,$proc.StartTime.ToUniversalTime().Ticks) | Set-Content -LiteralPath "$run\$Name.pid" -Encoding ascii
}
function Wait-ProjectUrl([string]$Url,[string]$Name){
 for($i=0;$i -lt 90;$i++){
  if(!(Get-ProjectProcess $Name)){Get-Content "$run\$Name.err" -Tail 24;throw "$Name exited"}
  try{if((Invoke-WebRequest -UseBasicParsing -Uri $Url -TimeoutSec 3).StatusCode -eq 200){return}}catch{}
  Start-Sleep -Milliseconds 700
 }
 throw "$Url unavailable. Check logs in $run."
}
if($Action -eq 'stop'){
 foreach($name in 'web','api'){
  $proc=Get-ProjectProcess $name
  if($proc){& taskkill.exe /PID $proc.Id /T /F | Out-Host}
  if(Test-Path "$run\$name.pid"){Remove-Item -LiteralPath "$run\$name.pid"}
 }
 if((Test-Path $pgctl) -and (Test-Path "$database\postmaster.pid")){
  & $pgctl -D $database status | Out-Null
  if($LASTEXITCODE -eq 0){
   & $pgctl -D $database -m fast -w stop
   Assert-Success 'pg_ctl'
  }elseif($LASTEXITCODE -ne 3){throw 'Cannot verify PostgreSQL status.'}
 }
 Write-Host 'TerraWing stopped.'
 exit 0
}
if($stage){
 if((Get-ProjectProcess 'api') -or (Get-ProjectProcess 'web')){throw 'Stop staging before rebuilding.'}
 $stageName=$env:TERRAWING_STAGE_NAME
 if(!$stageName){$stageName='tw-local-'+[guid]::NewGuid().ToString('N').Substring(0,12)}
 if($stageName -cnotmatch '^[A-Za-z0-9]+[A-Za-z0-9-]*$'){throw 'Invalid stage name.'}
 $stageRoot=Join-Path $installState $stageName
 & $python scripts\prepare_stage.py --release $stageName
 Assert-Success 'Stage sources'
 $env:BACKEND_URL='http://127.0.0.1:8110'
 $env:SITE_URL='http://localhost:3100'
 $env:AEROLINK_ORIGINS='http://localhost:3100,http://127.0.0.1:3100'
 $env:NEXT_PUBLIC_SAMPLE='1'
 $env:OPENBLAS_NUM_THREADS='1'
 $env:OMP_NUM_THREADS='1'
 if(!(Test-Path "$stageRoot\frontend\node_modules\next\dist\bin\next")){
  npm.cmd ci --prefix "$stageRoot\frontend" --no-audit --no-fund
  Assert-Success 'Stage npm'
 }
 npm.cmd run build --prefix "$stageRoot\frontend"
 Assert-Success 'Stage build'
 Start-ProjectProcess 'api' $python '-m uvicorn api.index:app --host 127.0.0.1 --port 8110 --no-access-log' "$stageRoot\service" 8110
 Wait-ProjectUrl 'http://127.0.0.1:8110/api/health' 'api'
 Start-ProjectProcess 'web' (Get-Command node.exe).Source 'node_modules/next/dist/bin/next start -p 3100 -H 127.0.0.1' "$stageRoot\frontend" 3100
 Wait-ProjectUrl 'http://127.0.0.1:3100' 'web'
 Write-Host 'TerraWing staging ready at http://localhost:3100'
 exit 0
}
if(!(Test-Path $pgctl)){npm.cmd ci --prefix scripts --ignore-scripts;Assert-Success 'PostgreSQL binaries'}
if(!(Test-Path "$database\PG_VERSION")){
 $rng=[Security.Cryptography.RandomNumberGenerator]::Create()
 $bytes=New-Object byte[] 32
 $rng.GetBytes($bytes)
 ([BitConverter]::ToString($bytes)).Replace('-','') | Set-Content -Encoding ascii -LiteralPath $pass
 $identity=[Security.Principal.WindowsIdentity]::GetCurrent().Name
 & icacls.exe $pass /inheritance:r /grant:r "$($identity):(F)" | Out-Null
 Assert-Success 'Password permissions'
 & "$pgBin\initdb.exe" -D $database -U aerolink -A scram-sha-256 --pwfile=$pass -E UTF8 --locale=C
 Assert-Success 'initdb'
}
& $pgctl -D $database status | Out-Null
if($LASTEXITCODE -ne 0){
 & $pgctl -D $database -l "$run\pg.log" -o "-p $pgPort -h 127.0.0.1" -w start
 Assert-Success 'PostgreSQL'
}
if($Action -eq 'database'){exit 0}
$env:DATABASE_URL="postgresql+psycopg://aerolink:$(Get-Content $pass)@127.0.0.1:$pgPort/postgres"
$env:AEROLINK_DEMO='1'
$freshPython=!(Test-Path $python)
if($freshPython){
 if(Get-Command py.exe -ErrorAction SilentlyContinue){py.exe -3.12 -m venv .venv}else{python -m venv .venv}
 Assert-Success 'Python 3.12'
}
$hash=(Get-FileHash backend\requirements.txt).Hash
if($freshPython -or !(Test-Path "$installState\pip.lock") -or (Get-Content "$installState\pip.lock") -ne $hash){
 & $python -m pip install -r backend\requirements.txt
 Assert-Success 'pip'
 Set-Content "$installState\pip.lock" $hash
}
if(!(Test-Path ".models\minilm\model_quint8_avx2.onnx") -and !(Test-Path "$run\offline-encoder")){
 & $python -m backend.fetch_model
 if($LASTEXITCODE -ne 0){Write-Warning 'Using offline LSA encoder. See README.md.'; Set-Content "$run\offline-encoder" 'LSA'}
}
Start-ProjectProcess 'api' $python '-m uvicorn backend.main:app --host 127.0.0.1 --port 8100 --no-access-log' $root 8100
Wait-ProjectUrl 'http://127.0.0.1:8100/api/health' 'api'
if($Action -eq 'api'){exit 0}
if(!(Get-ProjectProcess 'web')){
 $npmHash=(Get-FileHash frontend\package-lock.json).Hash
 $install=!(Test-Path frontend\node_modules\next\dist\bin\next) -or !(Test-Path "$installState\npm.lock") -or (Get-Content "$installState\npm.lock") -ne $npmHash
 if($install){
  npm.cmd ci --prefix frontend
  Assert-Success 'npm'
  Set-Content "$installState\npm.lock" $npmHash
 }
 $build=Get-Item -LiteralPath frontend\.next\BUILD_ID -ErrorAction SilentlyContinue
 $inputs=Get-ChildItem frontend\app,frontend\components,frontend\lib,frontend\public,frontend\next.config.ts,frontend\package-lock.json -Recurse -File
 if($install -or !$build -or ($inputs | Where-Object LastWriteTimeUtc -GT $build.LastWriteTimeUtc)){
  npm.cmd run build --prefix frontend
  Assert-Success 'Next build'
 }
}
Start-ProjectProcess 'web' (Get-Command node.exe).Source 'node_modules/next/dist/bin/next start -p 3000 -H 127.0.0.1' "$root\frontend" 3000
Wait-ProjectUrl 'http://127.0.0.1:3000' 'web'
Write-Host 'TerraWing ready at http://localhost:3000 | http://localhost:3000/demo'
