# АвтоСервис CRM — документация

## Архитектура

```
autoservice-crm/
├── server/          # REST API: Node.js + Express + TypeScript + Prisma (PostgreSQL)
│   ├── prisma/
│   │   ├── schema.prisma   # Модель данных
│   │   └── seed.ts         # Демо-данные
│   └── src/
│       ├── index.ts        # Точка входа, подключение маршрутов
│       ├── middleware/auth.ts  # JWT-аутентификация и RBAC
│       └── routes/         # auth, clients, cars, orders, services, parts
├── client/          # SPA: React 18 + Vite + TypeScript + React Router
│   └── src/
│       ├── api/client.ts   # Axios-клиент с JWT-интерцепторами
│       ├── store/auth.tsx  # Контекст авторизации
│       └── pages/          # Дашборд, Заявки, Клиенты, Услуги, Склад
└── docs/
```

## Модель данных

- **User** — сотрудники (роли: ADMIN / MANAGER / MECHANIC)
- **Client → Car** — клиенты и их автомобили (1:N)
- **Order** — заявка: клиент + авто + статус + стоимость
- **Job** — работа в заявке (услуга + мастер)
- **Service** — прайс-лист услуг
- **Part / OrderPart** — склад запчастей и их списание на заявки

## Запуск (dev)

```bash
# 1. Ба данных (пример через Docker)
docker run -d --name crm-pg -e POSTGRES_PASSWORD=postgres -p 5432:5432 postgres:16

# 2. Сервер
cd server
cp .env.example .env
npm install
npx prisma migrate dev --name init
npm run seed
npm run dev            # http://localhost:4000

# 3. Клиент
cd ../client
npm install
npm run dev            # http://localhost:5173 (proxy /api -> :4000)
```

## Демо-доступы

| Роль | Email | Пароль |
|------|-------|--------|
| Админ | admin@autoservice.ru | admin123 |
| Менеджер | manager@autoservice.ru | manager123 |
| Механик | mechanic@autoservice.ru | mechanic123 |

## Основные эндпоинты API

| Метод | Путь | Описание | Права |
|-------|------|----------|-------|
| POST | /api/auth/login | Вход, выдача JWT | все |
| GET | /api/clients | Список/поиск клиентов | авторизованные |
| POST | /api/clients | Создать клиента | admin, manager |
| GET | /api/orders?status= | Заявки с фильтром | авторизованные |
| POST | /api/orders | Создать заявку | admin, manager |
| PATCH | /api/orders/:id/status | Сменить статус | все роли |
| POST | /api/orders/:id/parts | Списать запчасть на заявку | admin, manager |
| GET | /api/services | Прайс-лист | авторизованные |
| GET | /api/parts/low-stock | Дефицит на складе | авторизованные |
