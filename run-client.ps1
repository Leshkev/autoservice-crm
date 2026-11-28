# Запуск клиента CRM (PowerShell). Выполнять из корня проекта.
# Сервер должен быть уже запущен (run-server.ps1)

$ErrorActionPreference = "Stop"
Set-Location "$PSScriptRoot\client"

if (-not (Test-Path "node_modules")) { npm install }

npm run dev
Write-Host "Откройте http://localhost:5173  (login: admin@autoservice.ru / admin123)" -ForegroundColor Green
