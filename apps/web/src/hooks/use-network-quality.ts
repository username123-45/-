'use client';

import { NetworkQuality, MediaMode } from '@telemed/shared';
import { useConsultationStore } from '@/stores/consultation-store';
import { useCallback, useEffect, useRef } from 'react';

export function useNetworkQualityMonitor(
  peerConnection: RTCPeerConnection | null,
  onDegrade?: () => void,
) {
  const { setNetworkQuality, setMediaMode, networkQuality } = useConsultationStore();
  const degradedRef = useRef(false);

  const evaluateQuality = useCallback(async () => {
    let quality = NetworkQuality.GOOD;

    const connection = (navigator as Navigator & { connection?: { downlink?: number; effectiveType?: string } }).connection;
    if (connection) {
      const downlink = connection.downlink ?? 10;
      const effectiveType = connection.effectiveType;
      if (downlink < 0.5 || effectiveType === 'slow-2g' || effectiveType === '2g') {
        quality = NetworkQuality.POOR;
      } else if (downlink < 1.5 || effectiveType === '3g') {
        quality = NetworkQuality.FAIR;
      }
    }

    if (peerConnection) {
      const stats = await peerConnection.getStats();
      stats.forEach((report) => {
        if (report.type === 'inbound-rtp' && report.kind === 'video') {
          const packetsLost = report.packetsLost ?? 0;
          const packetsReceived = report.packetsReceived ?? 1;
          const lossRate = packetsLost / (packetsLost + packetsReceived);
          if (lossRate > 0.1) quality = NetworkQuality.POOR;
          else if (lossRate > 0.05) quality = NetworkQuality.FAIR;
        }
      });
    }

    setNetworkQuality(quality);

    if (quality === NetworkQuality.POOR && !degradedRef.current) {
      degradedRef.current = true;
      setMediaMode(MediaMode.AUDIO_ONLY);

      if (peerConnection) {
        const senders = peerConnection.getSenders();
        senders.forEach((sender) => {
          if (sender.track?.kind === 'video') {
            sender.track.enabled = false;
          }
        });
      }

      onDegrade?.();
    }
  }, [peerConnection, setNetworkQuality, setMediaMode, onDegrade]);

  useEffect(() => {
    const interval = setInterval(evaluateQuality, 3000);
    return () => clearInterval(interval);
  }, [evaluateQuality]);

  return { networkQuality };
}
