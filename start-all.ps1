$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "Lintas — memulai backend + frontend (2 proses baru)..." -ForegroundColor Cyan
Write-Host "  Backend:  http://localhost:9100/api/v1"
Write-Host "  Frontend: http://localhost:4210"
Write-Host "  Tutup jendela PowerShell masing-masing untuk menghentikan."
Write-Host ""

Start-Process powershell -ArgumentList @(
  "-NoExit",
  "-File",
  (Join-Path $root "start-backend.ps1")
)

Start-Sleep -Seconds 2

Start-Process powershell -ArgumentList @(
  "-NoExit",
  "-File",
  (Join-Path $root "start-frontend.ps1")
)