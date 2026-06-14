# Архитектура TeleMed Cloud

## 1. Обзор системы

TeleMed Cloud — monorepo SaaS-платформа для телемедицины с тремя ролями: **Patient**, **Doctor**, **Admin**.

```
┌─────────────────────────────────────────────────────────────────┐
│                        Клиенты (Browser)                        │
│  Landing │ Auth │ Patient UI │ Doctor UI │ Admin UI │ WebRTC   │
└────────────────────────────┬────────────────────────────────────┘
                             │ HTTPS / WSS
┌────────────────────────────▼────────────────────────────────────┐
│                     Next.js 15 (apps/web)                       │
│  App Router │ Zustand │ shadcn/ui │ WebRTC Client │ Socket.io  │
└────────────────────────────┬────────────────────────────────────┘
                             │ REST + WebSocket
┌────────────────────────────▼────────────────────────────────────┐
│                      NestJS API (apps/api)                      │
│  Auth │ Users │ Appointments │ Consultations │ Documents │ Chat  │
│  Notifications │ Admin KPI │ WebRTC Signaling │ Audit            │
└──────┬──────────────┬──────────────┬──────────────┬─────────────┘
       │              │              │              │
┌──────▼──────┐ ┌─────▼─────┐ ┌─────▼─────┐ ┌──────▼──────┐
│ PostgreSQL  │ │   MinIO   │ │   Redis   │ │  Socket.io  │
│  (Prisma)   │ │  (S3 API) │ │  (queue)  │ │  (signaling)│
└─────────────┘ └───────────┘ └───────────┘ └─────────────┘
```

## 2. Monorepo layout

| Пакет | Назначение |
|-------|------------|
| `apps/web` | Next.js 15 SPA/SSR, UI всех ролей, WebRTC клиент |
| `apps/api` | NestJS REST + WebSocket gateway, бизнес-логика |
| `packages/shared` | TypeScript типы, enums, DTO контракты |

## 3. Модули backend (NestJS)

| Модуль | Ответственность |
|--------|-----------------|
| `AuthModule` | JWT access/refresh, bcrypt, RBAC guards |
| `UsersModule` | CRUD профилей Patient/Doctor |
| `AppointmentsModule` | Запись, расписание, очередь |
| `ConsultationsModule` | Сессии, статусы, заключения |
| `DocumentsModule` | Upload/download через MinIO |
| `ChatModule` | Сообщения консультации |
| `NotificationsModule` | Push/in-app уведомления |
| `AdminModule` | KPI, аналитика |
| `WebRtcModule` | Socket.io signaling, ICE |
| `AuditModule` | Audit log всех действий |
| `PrismaModule` | ORM, миграции |

## 4. Потоки данных

### 4.1 Запись на приём
```
Patient → POST /appointments → Queue status WAITING
       → Upload docs → MinIO + DB record
       → WebSocket: queue position updates
```

### 4.2 Консультация
```
Doctor starts → Consultation IN_PROGRESS
             → WebRTC offer/answer via Socket.io
             → Chat messages persisted
             → Network quality monitor → auto degrade video→audio
Doctor ends  → MedicalRecord saved → PDF export
```

### 4.3 Безопасность
- Access Token (15 min) + Refresh Token (7 days, httpOnly cookie)
- RBAC: `@Roles('PATIENT' | 'DOCTOR' | 'ADMIN')`
- bcrypt (rounds: 12)
- AuditLog на все мутации
- TLS badge в UI консультации

## 5. Сетевая адаптация

Модуль `NetworkQualityMonitor` (frontend):
- Измеряет RTT, packet loss, bandwidth через `navigator.connection` + WebRTC stats
- Уровни: `GOOD` | `FAIR` | `POOR`
- При `POOR`: disable video track, enable audio+chat banner
- Без разрыва PeerConnection — только replaceTrack / mute video

## 6. Docker services

| Service | Port | Назначение |
|---------|------|------------|
| postgres | 5432 | Основная БД |
| minio | 9000/9001 | Файловое хранилище |
| redis | 6379 | Очереди, pub/sub |
| api | 4000 | NestJS |
| web | 3000 | Next.js |

## 7. RBAC матрица

| Endpoint group | PATIENT | DOCTOR | ADMIN |
|----------------|---------|--------|-------|
| /auth/* | ✓ | ✓ | ✓ |
| /appointments (own) | ✓ | read assigned | ✓ |
| /consultations | join own | manage | read all |
| /documents (own) | ✓ | read patient | ✓ |
| /admin/* | ✗ | ✗ | ✓ |
