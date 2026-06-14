# Backend API Endpoints

Base URL: `http://localhost:4000/api/v1`

## Auth

| Method | Endpoint | Auth | Описание |
|--------|----------|------|----------|
| POST | `/auth/register` | — | Регистрация (patient/doctor) |
| POST | `/auth/login` | — | Вход, возвращает accessToken |
| POST | `/auth/refresh` | refresh cookie | Обновление access token |
| POST | `/auth/logout` | JWT | Выход, revoke refresh |
| GET | `/auth/me` | JWT | Текущий пользователь |

## Users / Profiles

| Method | Endpoint | Auth | Roles | Описание |
|--------|----------|------|-------|----------|
| GET | `/users/profile` | JWT | ALL | Свой профиль |
| PATCH | `/users/profile` | JWT | ALL | Обновление профиля |
| GET | `/users/doctors` | JWT | PATIENT | Список врачей |
| GET | `/users/doctors/:id` | JWT | PATIENT | Карточка врача |
| GET | `/specialties` | — | — | Список специальностей |

## Appointments

| Method | Endpoint | Auth | Roles | Описание |
|--------|----------|------|-------|----------|
| POST | `/appointments` | JWT | PATIENT | Создать запись |
| GET | `/appointments/my` | JWT | PATIENT | Мои записи |
| GET | `/appointments/doctor` | JWT | DOCTOR | Записи врача |
| GET | `/appointments/:id` | JWT | PATIENT, DOCTOR | Детали записи |
| PATCH | `/appointments/:id/queue-status` | JWT | DOCTOR, ADMIN | Смена статуса очереди |
| DELETE | `/appointments/:id` | JWT | PATIENT | Отмена записи |

## Consultations

| Method | Endpoint | Auth | Roles | Описание |
|--------|----------|------|-------|----------|
| POST | `/consultations/start/:appointmentId` | JWT | DOCTOR | Начать консультацию |
| POST | `/consultations/:id/end` | JWT | DOCTOR | Завершить |
| GET | `/consultations/:id` | JWT | PATIENT, DOCTOR | Детали сессии |
| GET | `/consultations/history` | JWT | PATIENT | История приёмов |
| PATCH | `/consultations/:id/media-mode` | JWT | ALL | Смена режима (video/audio) |

## Medical Records

| Method | Endpoint | Auth | Roles | Описание |
|--------|----------|------|-------|----------|
| POST | `/medical-records` | JWT | DOCTOR | Создать заключение |
| PATCH | `/medical-records/:id` | JWT | DOCTOR | Обновить |
| GET | `/medical-records/:id` | JWT | PATIENT, DOCTOR | Просмотр |
| GET | `/medical-records/:id/pdf` | JWT | PATIENT, DOCTOR | Экспорт PDF |

## Documents

| Method | Endpoint | Auth | Roles | Описание |
|--------|----------|------|-------|----------|
| POST | `/documents/upload` | JWT | PATIENT | Upload PDF/JPG/PNG |
| GET | `/documents/my` | JWT | PATIENT | Мои документы |
| GET | `/documents/patient/:patientId` | JWT | DOCTOR | Документы пациента |
| GET | `/documents/:id/download` | JWT | PATIENT, DOCTOR | Presigned URL |

## Chat

| Method | Endpoint | Auth | Roles | Описание |
|--------|----------|------|-------|----------|
| GET | `/chat/:consultationId/messages` | JWT | PATIENT, DOCTOR | История чата |
| POST | `/chat/:consultationId/messages` | JWT | PATIENT, DOCTOR | Отправить сообщение |

## Notifications

| Method | Endpoint | Auth | Roles | Описание |
|--------|----------|------|-------|----------|
| GET | `/notifications` | JWT | ALL | Список |
| PATCH | `/notifications/:id/read` | JWT | ALL | Прочитано |
| PATCH | `/notifications/read-all` | JWT | ALL | Все прочитаны |

## Admin

| Method | Endpoint | Auth | Roles | Описание |
|--------|----------|------|-------|----------|
| GET | `/admin/kpi` | JWT | ADMIN | KPI карточки |
| GET | `/admin/charts/consultations-by-day` | JWT | ADMIN | График по дням |
| GET | `/admin/charts/doctor-load` | JWT | ADMIN | Загрузка врачей |
| GET | `/admin/charts/avg-duration` | JWT | ADMIN | Средняя длительность |
| GET | `/admin/audit-logs` | JWT | ADMIN | Audit log |

## WebSocket Events (Socket.io namespace `/consultation`)

| Event | Direction | Описание |
|-------|-----------|----------|
| `join-room` | Client→Server | Вход в комнату консультации |
| `offer` | Bidirectional | WebRTC SDP offer |
| `answer` | Bidirectional | WebRTC SDP answer |
| `ice-candidate` | Bidirectional | ICE candidate |
| `chat-message` | Bidirectional | Real-time chat |
| `queue-update` | Server→Client | Обновление очереди |
| `consultation-status` | Server→Client | Смена статуса |
| `network-quality` | Client→Server | Отчёт о качестве сети |
| `media-mode-change` | Server→Client | Переключение video→audio |
