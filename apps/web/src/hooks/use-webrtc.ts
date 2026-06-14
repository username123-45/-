'use client';

import { useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '@/stores/auth-store';
import { useConsultationStore } from '@/stores/consultation-store';
import { useNetworkQualityMonitor } from './use-network-quality';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:4000';

export function useWebRTC(consultationId: string) {
  const { user, accessToken } = useAuthStore();
  const {
    setLocalStream,
    setRemoteStream,
    setConnected,
    addChatMessage,
    setMediaMode,
    mediaMode,
    reset,
  } = useConsultationStore();

  const socketRef = useRef<Socket | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);

  const emitNetworkQuality = useCallback(
    (quality: string) => {
      socketRef.current?.emit('network-quality', {
        consultationId,
        quality,
        userId: user?.id,
        role: user?.role,
      });
    },
    [consultationId, user],
  );

  useNetworkQualityMonitor(pcRef.current, () => emitNetworkQuality('POOR'));

  const init = useCallback(async () => {
    if (!user || !consultationId) return;

    const socket = io(`${WS_URL}/consultation`, { transports: ['websocket'] });
    socketRef.current = socket;

    const pc = new RTCPeerConnection({
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
    });
    pcRef.current = pc;

    pc.ontrack = (event) => {
      const [stream] = event.streams;
      setRemoteStream(stream);
      if (remoteVideoRef.current) remoteVideoRef.current.srcObject = stream;
    };

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit('ice-candidate', { consultationId, candidate: event.candidate });
      }
    };

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      setLocalStream(stream);
      if (localVideoRef.current) localVideoRef.current.srcObject = stream;
      stream.getTracks().forEach((track) => pc.addTrack(track, stream));
    } catch (err) {
      console.error('Media access error:', err);
    }

    socket.emit('join-room', { consultationId, userId: user.id });

    socket.on('offer', async ({ offer }: { offer: RTCSessionDescriptionInit }) => {
      await pc.setRemoteDescription(offer);
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      socket.emit('answer', { consultationId, answer });
    });

    socket.on('answer', async ({ answer }: { answer: RTCSessionDescriptionInit }) => {
      await pc.setRemoteDescription(answer);
    });

    socket.on('ice-candidate', async ({ candidate }: { candidate: RTCIceCandidateInit }) => {
      await pc.addIceCandidate(candidate);
    });

    socket.on('chat-message', (message) => addChatMessage(message));

    socket.on('media-mode-change', ({ mediaMode: mode }: { mediaMode: string }) => {
      setMediaMode(mode as any);
      if (mode === 'AUDIO_ONLY' && pcRef.current) {
        pcRef.current.getSenders().forEach((s) => {
          if (s.track?.kind === 'video') s.track.enabled = false;
        });
      }
    });

    socket.on('user-joined', async () => {
      if (user.role === 'DOCTOR') {
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        socket.emit('offer', { consultationId, offer });
      }
    });

    setConnected(true);
  }, [user, consultationId, setLocalStream, setRemoteStream, setConnected, addChatMessage, setMediaMode]);

  const sendChat = useCallback(
    (content: string) => {
      if (!user) return;
      socketRef.current?.emit('chat-message', {
        consultationId,
        senderId: user.id,
        content,
      });
    },
    [consultationId, user],
  );

  const toggleVideo = useCallback(() => {
    const stream = useConsultationStore.getState().localStream;
    stream?.getVideoTracks().forEach((t) => (t.enabled = !t.enabled));
  }, []);

  const toggleAudio = useCallback(() => {
    const stream = useConsultationStore.getState().localStream;
    stream?.getAudioTracks().forEach((t) => (t.enabled = !t.enabled));
  }, []);

  const cleanup = useCallback(() => {
    pcRef.current?.close();
    socketRef.current?.disconnect();
    useConsultationStore.getState().localStream?.getTracks().forEach((t) => t.stop());
    reset();
  }, [reset]);

  useEffect(() => {
    init();
    return cleanup;
  }, [init, cleanup]);

  return {
    localVideoRef,
    remoteVideoRef,
    sendChat,
    toggleVideo,
    toggleAudio,
    mediaMode,
    socket: socketRef.current,
  };
}
