$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$nodeHome = Join-Path $root ".tools\node-v22.23.4"
$env:PATH = "$nodeHome;C:\Program Files\PostgreSQL\16\bin;" + $env:PATH

# Ensure PostgreSQL service is running
$pg = Get-Service postgresql-x64-16 -ErrorAction SilentlyContinue
if ($pg -and $pg.Status -ne "Running") {
  Start-Service postgresql-x64-16
}

Set-Location (Join-Path $root "backend")
pnpm start:dev
