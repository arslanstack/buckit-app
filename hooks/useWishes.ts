import { useWishStore } from '../store/useWishStore';
import { wishesApi, Wish } from '../lib/wishes';
import { useAuthStore } from '../store/useAuthStore';
import * as Crypto from 'expo-crypto';

export const useWishes = () => {
  const store = useWishStore();
  const safeWishes = Array.isArray(store.wishes) ? store.wishes : [];

  const handleSync = async () => {
    if (useAuthStore.getState().isGuest) return;
    try {
      const unsynced = store.getUnsynced() || [];
      if (unsynced.length > 0) {
        const result = await wishesApi.syncWishes(unsynced);
        const data = result.data?.data || result.data || result;
        if (Array.isArray(data)) {
          store.setWishes(data);
        }
      } else {
        const result = await wishesApi.getWishes();
        const data = result.data?.data || result.data || result;
        if (Array.isArray(data)) {
          store.setWishes(data);
        }
      }
    } catch (error) {
      console.warn('Failed to sync wishes', error);
    }
  };

  const addWish = async (wishData: { action: string; name: string; note?: string }) => {
    const newWish: Wish = {
      id: Crypto.randomUUID(),
      action: wishData.action,
      thing: wishData.name,
      description: wishData.note,
      status: 'pending',
      completed_at: null,
      created_at: new Date().toISOString(),
      synced_at: null,
    };

    store.addWish(newWish);
    
    if (!useAuthStore.getState().isGuest) {
      try {
        await wishesApi.createWish(newWish);
        handleSync();
      } catch (error) {
        console.warn('API create failed, will sync later', error);
      }
    }
  };

  const updateWish = async (id: string, updates: Partial<Wish>) => {
    store.updateWish(id, updates);
    
    if (!useAuthStore.getState().isGuest) {
      try {
        await wishesApi.updateWish(id, updates);
        handleSync();
      } catch (error) {
        console.warn('API update failed, will sync later', error);
      }
    }
  };

  const deleteWish = async (id: string) => {
    store.deleteWish(id);
    
    if (!useAuthStore.getState().isGuest) {
      try {
        await wishesApi.deleteWish(id);
        handleSync();
      } catch (error) {
        console.warn('API delete failed', error);
      }
    }
  };

  const markComplete = async (id: string) => {
    store.markComplete(id);
    
    if (!useAuthStore.getState().isGuest) {
      try {
        // Find the updated wish in the store (it was updated synchronously above)
        const updatedWish = useWishStore.getState().wishes.find(w => w.id === id);
        if (updatedWish) {
          await wishesApi.updateWish(id, { 
            status: updatedWish.status, 
            completed_at: updatedWish.completed_at 
          });
          handleSync();
        }
      } catch (error) {
        console.warn('API complete status update failed, will sync later', error);
      }
    }
  };

  return {
    wishes: safeWishes,
    addWish,
    updateWish,
    deleteWish,
    markComplete,
    syncWishes: handleSync,
  };
};
