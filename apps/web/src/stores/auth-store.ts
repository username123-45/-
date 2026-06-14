import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Role } from '@telemed/shared';
import { api } from './api';

interface User {
  id: string;
  email: string;
  role: Role;
  patientProfile?: {
    id: string;
    firstName: string;
    lastName: string;
    phone?: string;
  };
  doctorProfile?: {
    id: string;
    firstName: string;
    lastName: string;
    specialty?: { name: string };
  };
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: Record<string, string>) => Promise<void>;
  logout: () => Promise<void>;
  fetchMe: () => Promise<void>;
  setToken: (token: string) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      isLoading: false,

      login: async (email, password) => {
        set({ isLoading: true });
        try {
          const res = await api<{ success: boolean; data: { user: User; accessToken: string } }>(
            '/auth/login',
            { method: 'POST', body: JSON.stringify({ email, password }) },
          );
          set({ user: res.data.user, accessToken: res.data.accessToken, isLoading: false });
        } catch (e) {
          set({ isLoading: false });
          throw e;
        }
      },

      register: async (data) => {
        set({ isLoading: true });
        try {
          const res = await api<{ success: boolean; data: { user: User; accessToken: string } }>(
            '/auth/register',
            { method: 'POST', body: JSON.stringify(data) },
          );
          set({ user: res.data.user, accessToken: res.data.accessToken, isLoading: false });
        } catch (e) {
          set({ isLoading: false });
          throw e;
        }
      },

      logout: async () => {
        const token = get().accessToken;
        if (token) {
          try {
            await api('/auth/logout', { method: 'POST', token });
          } catch {
            // ignore
          }
        }
        set({ user: null, accessToken: null });
      },

      fetchMe: async () => {
        const token = get().accessToken;
        if (!token) return;
        try {
          const res = await api<{ success: boolean; data: User }>('/auth/me', { token });
          set({ user: res.data });
        } catch {
          set({ user: null, accessToken: null });
        }
      },

      setToken: (token) => set({ accessToken: token }),
    }),
    { name: 'telemed-auth', partialize: (s) => ({ accessToken: s.accessToken, user: s.user }) },
  ),
);
