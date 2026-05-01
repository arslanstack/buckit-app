import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { altAccents } from '../tokens/color';

interface ThemeStore {
  mode: 'light' | 'dark';
  accent: keyof typeof altAccents;
  cardStyle: 'card' | 'receipt' | 'sticker';
  completedStyle: 'strikethrough' | 'faded' | 'stamp' | 'moved';
  toggleMode: () => void;
  setAccent: (accent: keyof typeof altAccents) => void;
  setCardStyle: (style: 'card' | 'receipt' | 'sticker') => void;
  setCompletedStyle: (style: 'strikethrough' | 'faded' | 'stamp' | 'moved') => void;
}

export const useThemeStore = create<ThemeStore>()(
  persist(
    (set) => ({
      mode: 'light',
      accent: 'yellow',
      cardStyle: 'card',
      completedStyle: 'strikethrough',
      toggleMode: () => set((state) => ({ mode: state.mode === 'light' ? 'dark' : 'light' })),
      setAccent: (accent) => set({ accent }),
      setCardStyle: (cardStyle) => set({ cardStyle }),
      setCompletedStyle: (completedStyle) => set({ completedStyle }),
    }),
    {
      name: '@buckit/theme',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
