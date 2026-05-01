import { useWishStore } from '../store/useWishStore';
import { wishesApi, Wish, syncWishesWithServer } from '../lib/wishes';
import { useAuthStore } from '../store/useAuthStore';
import * as Crypto from 'expo-crypto';

export const useWishes = () => {
  const store = useWishStore();
  const safeWishes = Array.isArray(store.wishes) ? store.wishes : [];

  const addWish = async (wishData: { action: string; name: string; note?: string }) => {
    const newWish: Wish = {
      id: Crypto.randomUUID(),
      action: wishData.action,
      thing: wishData.name,
      description: wishData.note || undefined,
      status: 'pending',
      completed_at: null,
      created_at: new Date().toISOString(),
      synced_at: null,
    };

    store.addWish(newWish);

    if (!useAuthStore.getState().isGuest) {
      try {
        await wishesApi.createWish(newWish);
      } catch {
        // Will be picked up by next periodic sync via synced_at === null.
      }
      // Fire-and-forget trigger sync after optimistic create.
      syncWishesWithServer(false);
    }
  };

  const updateWish = async (id: string, updates: Partial<Wish>) => {
    // Clear synced_at so the periodic sync knows this wish needs re-syncing.
    store.updateWish(id, { ...updates, synced_at: null });

    if (!useAuthStore.getState().isGuest) {
      try {
        await wishesApi.updateWish(id, updates);
      } catch {
        // Will be picked up by next periodic sync.
      }
      syncWishesWithServer(false);
    }
  };

  const deleteWish = async (id: string) => {
    store.deleteWish(id);

    if (!useAuthStore.getState().isGuest) {
      try {
        await wishesApi.deleteWish(id);
      } catch {
        console.warn('[BuckIt] API delete failed');
      }
      // After delete, sync to reconcile server state.
      syncWishesWithServer(false);
    }
  };

  const markComplete = async (id: string) => {
    // Store's markComplete already clears synced_at.
    store.markComplete(id);

    if (!useAuthStore.getState().isGuest) {
      try {
        const updatedWish = useWishStore.getState().wishes.find((w) => w.id === id);
        if (updatedWish) {
          await wishesApi.updateWish(id, {
            status: updatedWish.status,
            completed_at: updatedWish.completed_at,
          });
        }
      } catch {
        // Will be picked up by next periodic sync.
      }
      syncWishesWithServer(false);
    }
  };

  return {
    wishes: safeWishes,
    addWish,
    updateWish,
    deleteWish,
    markComplete,
    // Expose for pull-to-refresh and auth event callers.
    // sendAll=true on login/register, false for pull-to-refresh.
    syncWishes: (sendAll = false) => syncWishesWithServer(sendAll),
  };
};
