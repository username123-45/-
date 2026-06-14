# ER-диаграмма базы данных

## Mermaid ER Diagram

```mermaid
erDiagram
    User ||--o| PatientProfile : "has (1:1)"
    User ||--o| DoctorProfile : "has (1:1)"
    User ||--o{ Notification : "receives"
    User ||--o{ AuditLog : "performs"
    User ||--o{ ChatMessage : "sends"

    PatientProfile ||--o{ Appointment : "books"
    DoctorProfile ||--o{ Appointment : "assigned"
    DoctorProfile }o--|| Specialty : "belongs to"

    Appointment ||--o| Consultation : "leads to"
    Consultation ||--o| MedicalRecord : "produces"
    Consultation ||--o{ ChatMessage : "contains"
    Consultation ||--o{ UploadedDocument : "attached"

    PatientProfile ||--o{ UploadedDocument : "uploads"
    MedicalRecord ||--o{ UploadedDocument : "references"

    User {
        uuid id PK
        string email UK
        string passwordHash
        enum role
        boolean isActive
        datetime createdAt
        datetime updatedAt
    }

    PatientProfile {
        uuid id PK
        uuid userId FK UK
        string firstName
        string lastName
        date dateOfBirth
        string phone
        string address
        string snils
    }

    DoctorProfile {
        uuid id PK
        uuid userId FK UK
        uuid specialtyId FK
        string firstName
        string lastName
        string licenseNumber
        text bio
        boolean isOnline
    }

    Specialty {
        uuid id PK
        string name UK
        string slug UK
    }

    Appointment {
        uuid id PK
        uuid patientId FK
        uuid doctorId FK
        datetime scheduledAt
        enum status
        enum queueStatus
        int queuePosition
        text complaint
        datetime createdAt
    }

    Consultation {
        uuid id PK
        uuid appointmentId FK UK
        enum status
        datetime startedAt
        datetime endedAt
        int durationMinutes
        enum mediaMode
    }

    MedicalRecord {
        uuid id PK
        uuid consultationId FK UK
        text complaints
        text anamnesis
        text diagnosis
        json quickTags
        text conclusion
        string pdfUrl
        datetime createdAt
    }

    UploadedDocument {
        uuid id PK
        uuid patientId FK
        uuid consultationId FK
        string fileName
        string mimeType
        string s3Key
        int fileSize
        datetime uploadedAt
    }

    ChatMessage {
        uuid id PK
        uuid consultationId FK
        uuid senderId FK
        text content
        datetime sentAt
    }

    Notification {
        uuid id PK
        uuid userId FK
        string title
        text body
        enum type
        boolean isRead
        datetime createdAt
    }

    AuditLog {
        uuid id PK
        uuid userId FK
        string action
        string entity
        string entityId
        json metadata
        string ipAddress
        datetime createdAt
    }

    RefreshToken {
        uuid id PK
        uuid userId FK
        string tokenHash UK
        datetime expiresAt
        datetime createdAt
    }
```

## Описание связей

| Связь | Тип | Описание |
|-------|-----|----------|
| User → PatientProfile | 1:1 | Профиль пациента (role=PATIENT) |
| User → DoctorProfile | 1:1 | Профиль врача (role=DOCTOR) |
| DoctorProfile → Specialty | N:1 | Специальность врача |
| PatientProfile → Appointment | 1:N | Записи пациента |
| DoctorProfile → Appointment | 1:N | Приёмы врача |
| Appointment → Consultation | 1:1 | Одна консультация на запись |
| Consultation → MedicalRecord | 1:1 | Заключение после приёма |
| Consultation → ChatMessage | 1:N | Чат консультации |
| PatientProfile → UploadedDocument | 1:N | Документы пациента |
| Consultation → UploadedDocument | 1:N | Документы привязанные к приёму |
| User → Notification | 1:N | Уведомления пользователя |
| User → AuditLog | 1:N | Аудит действий |
| User → RefreshToken | 1:N | Refresh tokens (rotation) |

## Enums

- **Role:** PATIENT, DOCTOR, ADMIN
- **AppointmentStatus:** SCHEDULED, CONFIRMED, CANCELLED, COMPLETED
- **QueueStatus:** WAITING, SOON, IN_PROGRESS, COMPLETED
- **ConsultationStatus:** PENDING, IN_PROGRESS, COMPLETED, CANCELLED
- **MediaMode:** VIDEO, AUDIO_ONLY, CHAT_ONLY
- **NotificationType:** APPOINTMENT, CONSULTATION, SYSTEM, QUEUE
