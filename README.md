# autoservice-crm

CRM-система для автосервиса: управление заявками, клиентами, автомобилями, услугами и складом запчастей.

## Стек

| Слой | Технологии |
|------|------------|
| Backend | Node.js, Express, TypeScript, Prisma ORM, PostgreSQL |
| Auth | JWT + RBAC (ADMIN / MANAGER / MECHANIC), bcrypt |
| Validation | Zod |
| Frontend | React 18, Vite, TypeScript, React Router, Axios |
| Инфраструктура | Docker Compose |

## Структура

```
├── server/   # REST API (Express + Prisma) — порт 4000
├── client/   # SPA (React + Vite) — порт 5173, proxy /api → 4000
└── docs/     # Архитектура, модель данных, эндпоинты API
```

## Быстрый старт

```bash
# БД
docker compose up -d db

# API
cd server && cp .env.example .env
npm install && npx prisma migrate dev --name init && npm run seed && npm run dev

# UI (в другом терминале)
cd client && npm install && npm run dev
```

Откройте http://localhost:5173 — вход: `admin@autoservice.ru` / `admin123`.

Подробнее: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)

## Возможности

- 📋 Заявки с жизненным циклом статусов (новая → в работе → ожидание запчастей → выполнена)
- 👥 База клиентов и их автомобилей (VIN, госномер)
- 🔧 Прайс-лист услуг, распределение работ между мастерами
- 📦 Склад запчастей: авто-списание при добавлении в заявку, контроль минимального остатка
- 💰 Автоматический пересчёт итоговой стоимости заявки
- 🔐 Разграничение прав по ролям