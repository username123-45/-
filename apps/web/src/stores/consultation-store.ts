import { create } from 'zustand';
import { NetworkQuality, MediaMode } from '@telemed/shared';

interface ConsultationState {
  mediaMode: MediaMode;
  networkQuality: NetworkQuality;
  isConnected: boolean;
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  chatMessages: Array<{ id: string; content: string; sender: { email: string; role: string }; sentAt: string }>;
  setMediaMode: (mode: MediaMode) => void;
  setNetworkQuality: (quality: NetworkQuality) => void;
  setConnected: (v: boolean) => void;
  setLocalStream: (s: MediaStream | null) => void;
  setRemoteStream: (s: MediaStream | null) => void;
  addChatMessage: (msg: ConsultationState['chatMessages'][0]) => void;
  setChatMessages: (msgs: ConsultationState['chatMessages']) => void;
  reset: () => void;
}

export const useConsultationStore = create<ConsultationState>((set) => ({
  mediaMode: MediaMode.VIDEO,
  networkQuality: NetworkQuality.GOOD,
  isConnected: false,
  localStream: null,
  remoteStream: null,
  chatMessages: [],
  setMediaMode: (mediaMode) => set({ mediaMode }),
  setNetworkQuality: (networkQuality) => set({ networkQuality }),
  setConnected: (isConnected) => set({ isConnected }),
  setLocalStream: (localStream) => set({ localStream }),
  setRemoteStream: (remoteStream) => set({ remoteStream }),
  addChatMessage: (msg) => set((s) => ({ chatMessages: [...s.chatMessages, msg] })),
  setChatMessages: (chatMessages) => set({ chatMessages }),
  reset: () =>
    set({
      mediaMode: MediaMode.VIDEO,
      networkQuality: NetworkQuality.GOOD,
      isConnected: false,
      localStream: null,
      remoteStream: null,
      chatMessages: [],
    }),
}));
