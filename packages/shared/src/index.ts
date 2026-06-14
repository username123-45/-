export enum Role {
  PATIENT = 'PATIENT',
  DOCTOR = 'DOCTOR',
  ADMIN = 'ADMIN',
}

export enum QueueStatus {
  WAITING = 'WAITING',
  SOON = 'SOON',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
}

export enum ConsultationStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum MediaMode {
  VIDEO = 'VIDEO',
  AUDIO_ONLY = 'AUDIO_ONLY',
  CHAT_ONLY = 'CHAT_ONLY',
}

export enum NetworkQuality {
  GOOD = 'GOOD',
  FAIR = 'FAIR',
  POOR = 'POOR',
}

export const QUICK_TAGS = [
  'Терапия скорректирована',
  'Доза увеличена',
  'Требуется очный осмотр',
  'Контроль через месяц',
] as const;

export type QuickTag = (typeof QUICK_TAGS)[number];

export interface JwtPayload {
  sub: string;
  email: string;
  role: Role;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}
