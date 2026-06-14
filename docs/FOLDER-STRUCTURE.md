# Структура папок TeleMed Cloud

```
telemed-cloud/
├── README.md
├── package.json                 # Monorepo root (npm workspaces)
├── docker-compose.yml
├── .env.example
├── .gitignore
│
├── docs/
│   ├── ARCHITECTURE.md          # Архитектура системы
│   ├── ER-DIAGRAM.md            # ER-диаграмма БД
│   ├── API-ENDPOINTS.md         # REST + WebSocket API
│   └── WIREFRAMES.md            # UI wireframes
│
├── packages/
│   └── shared/
│       ├── package.json
│       ├── tsconfig.json
│       └── src/
│           └── index.ts         # Enums, types, constants
│
├── apps/
│   ├── api/                     # NestJS Backend
│   │   ├── Dockerfile
│   │   ├── package.json
│   │   ├── nest-cli.json
│   │   ├── tsconfig.json
│   │   ├── prisma/
│   │   │   ├── schema.prisma    # Prisma ORM schema
│   │   │   └── seed.ts          # Demo data
│   │   └── src/
│   │       ├── main.ts
│   │       ├── app.module.ts
│   │       ├── prisma/          # Prisma module
│   │       ├── auth/            # JWT auth, refresh tokens
│   │       ├── users/           # Profiles
│   │       ├── specialties/
│   │       ├── appointments/    # Booking, queue
│   │       ├── consultations/   # Sessions, media mode
│   │       ├── medical-records/ # Conclusions, PDF
│   │       ├── documents/       # MinIO uploads
│   │       ├── chat/            # Chat messages
│   │       ├── notifications/
│   │       ├── admin/           # KPI, charts
│   │       ├── audit/           # Audit log
│   │       ├── webrtc/          # Socket.io gateway
│   │       ├── common/guards/   # JWT, RBAC
│   │       └── decorators/
│   │
│   └── web/                     # Next.js 15 Frontend
│       ├── Dockerfile
│       ├── package.json
│       ├── next.config.js
│       ├── tailwind.config.ts
│       └── src/
│           ├── app/             # App Router pages
│           │   ├── page.tsx           # Landing
│           │   ├── login/
│           │   ├── register/
│           │   ├── patient/           # Patient dashboard
│           │   ├── doctor/            # Doctor dashboard
│           │   ├── admin/             # Admin dashboard
│           │   └── consultation/[id]/ # Consultation room
│           ├── components/
│           │   ├── ui/                # shadcn-style
│           │   ├── layout/
│           │   └── consultation/
│           ├── hooks/
│           │   ├── use-webrtc.ts
│           │   └── use-network-quality.ts
│           ├── stores/                # Zustand
│           └── lib/                   # API client, utils
```
