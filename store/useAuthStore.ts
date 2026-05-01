import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface User {
  id: string;
  name: string;
  email: string;
}

interface AuthState {
  token: string | null;
  user: User | null;
  isGuest: boolean;
  onboarded: boolean;
  setToken: (token: string) => void;
  setUser: (user: User) => void;
  setGuest: (isGuest: boolean) => void;
  setOnboarded: (onboarded: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      isGuest: true,
      onboarded: false,
      setToken: (token) => set({ token }),
      setUser: (user) => set({ user }),
      setGuest: (isGuest) => set({ isGuest }),
      setOnboarded: (onboarded) => set({ onboarded }),
      // Bug fix: must also reset isGuest to true on logout so app
      // correctly falls back to guest mode after clearing credentials.
      logout: () => set({ token: null, user: null, isGuest: true }),
    }),
    {
      name: '@buckit/auth',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
