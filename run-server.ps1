# Запуск сервера CRM (PowerShell). Выполнять из корня проекта.
# Требования: Node.js 18+, PostgreSQL запущен локально, создана БД autoservice_crm

$ErrorActionPreference = "Stop"
Set-Location "$PSScriptRoot\server"

# 1. Конфигурация окружения
if (-not (Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
    Write-Host "Создан server\.env — проверьте DATABASE_URL (пароль postgres)" -ForegroundColor Yellow
}

# 2. Зависимости
if (-not (Test-Path "node_modules")) { npm install }

# 3. Миграции + демо-данные + запуск
npx prisma migrate dev --name init
npm run seed
npm run dev
