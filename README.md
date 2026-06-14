# TeleMed Cloud

Облачная SaaS-платформа дистанционных медицинских консультаций.

## Стек

- **Frontend:** Next.js 15, TypeScript, Tailwind CSS, shadcn/ui, Zustand
- **Backend:** NestJS, PostgreSQL, Prisma, JWT, WebSocket
- **Video:** WebRTC + Socket.io
- **Storage:** MinIO (S3-compatible)
- **Infra:** Docker, Docker Compose

## Быстрый старт

```bash
# 1. Скопировать env
cp .env.example .env

# 2. Запустить инфраструктуру
docker compose up -d postgres minio redis

# 3. Установить зависимости
npm install

# 4. Миграции и seed
npm run db:migrate
npm run db:seed

# 5. Запуск dev
npm run dev
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:4000
- MinIO Console: http://localhost:9001

## Тестовые аккаунты (после seed)

| Роль | Email | Пароль |
|------|-------|--------|
| Администратор | admin@telemed.cloud | Admin123! |
| Врач | doctor@telemed.cloud | Doctor123! |
| Пациент | patient@telemed.cloud | Patient123! |

## Структура monorepo

```
telemed-cloud/
├── apps/
│   ├── api/          # NestJS backend
│   └── web/          # Next.js frontend
├── packages/
│   └── shared/       # Общие типы и константы
├── docs/             # Архитектура, ER, API, wireframes
└── docker-compose.yml
```
