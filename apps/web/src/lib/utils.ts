import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date) {
  return new Date(date).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const queueStatusLabels: Record<string, string> = {
  WAITING: 'Ожидает',
  SOON: 'Скоро приём',
  IN_PROGRESS: 'Идёт приём',
  COMPLETED: 'Завершено',
};

export const queueStatusColors: Record<string, string> = {
  WAITING: 'bg-yellow-100 text-yellow-800',
  SOON: 'bg-orange-100 text-orange-800',
  IN_PROGRESS: 'bg-green-100 text-green-800',
  COMPLETED: 'bg-gray-100 text-gray-800',
};
