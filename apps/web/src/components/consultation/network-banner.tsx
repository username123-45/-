'use client';

import { NetworkQuality, MediaMode } from '@telemed/shared';
import { useConsultationStore } from '@/stores/consultation-store';
import { Wifi, WifiOff, AlertTriangle } from 'lucide-react';

export function NetworkQualityBanner() {
  const { networkQuality, mediaMode } = useConsultationStore();

  if (networkQuality === NetworkQuality.GOOD) return null;

  const isPoor = networkQuality === NetworkQuality.POOR || mediaMode === MediaMode.AUDIO_ONLY;

  return (
    <div
      className={`flex items-center gap-3 rounded-lg px-4 py-3 ${
        isPoor ? 'bg-orange-50 text-orange-800' : 'bg-yellow-50 text-yellow-800'
      }`}
    >
      {isPoor ? <WifiOff className="h-5 w-5" /> : <AlertTriangle className="h-5 w-5" />}
      <div>
        <p className="font-medium">
          {isPoor
            ? 'Низкая скорость — переключено на аудио + чат'
            : 'Нестабильное соединение — качество может снизиться'}
        </p>
        <p className="text-sm opacity-80">Консультация продолжается без разрыва</p>
      </div>
      <Wifi className="ml-auto h-5 w-5 opacity-50" />
    </div>
  );
}
