import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Wish } from '../lib/wishes';

interface WishStore {
  wishes: Wish[];
  addWish: (wish: Wish) => void;
  updateWish: (id: string, updates: Partial<Wish>) => void;
  deleteWish: (id: string) => void;
  markComplete: (id: string) => void;
  setWishes: (wishes: Wish[]) => void;
  getUnsynced: () => Wish[];
}

export const useWishStore = create<WishStore>()(
  persist(
    (set, get) => ({
      wishes: [],
      addWish: (wish) => set((state) => {
        const current = Array.isArray(state.wishes) ? state.wishes : [];
        return { wishes: [wish, ...current] };
      }),
      updateWish: (id, updates) => set((state) => {
        const current = Array.isArray(state.wishes) ? state.wishes : [];
        return { wishes: current.map((w) => (w.id === id ? { ...w, ...updates } : w)) };
      }),
      deleteWish: (id) => set((state) => {
        const current = Array.isArray(state.wishes) ? state.wishes : [];
        return { wishes: current.filter((w) => w.id !== id) };
      }),
      markComplete: (id) => set((state) => {
        const current = Array.isArray(state.wishes) ? state.wishes : [];
        return {
          wishes: current.map((w) => {
            if (w.id === id) {
              const isDone = w.status === 'done';
              return {
                ...w,
                status: isDone ? 'pending' : 'done',
                completed_at: isDone ? null : new Date().toISOString(),
                synced_at: null, // Mark for sync
              };
            }
            return w;
          }),
        };
      }),
      setWishes: (wishes) => set({ wishes: Array.isArray(wishes) ? wishes : [] }),
      getUnsynced: () => {
        const current = get().wishes;
        return Array.isArray(current) ? current.filter((w) => !w.synced_at) : [];
      },
    }),
    {
      name: '@buckit/wishes',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
