$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$nodeHome = Join-Path $root ".tools\node-v22.23.4"
$env:PATH = "$nodeHome;" + $env:PATH

Set-Location (Join-Path $root "frontend")
pnpm start
