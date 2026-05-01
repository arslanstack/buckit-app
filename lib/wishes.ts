import api from './api';
import { useAuthStore } from '../store/useAuthStore';
import { useWishStore } from '../store/useWishStore';

export interface Wish {
  id: string;
  action: string;
  thing: string;
  description?: string;
  status: 'pending' | 'done';
  completed_at: string | null;
  created_at: string;
  synced_at?: string | null;
}

// ─── Raw API helpers ────────────────────────────────────────────────────────

export const wishesApi = {
  getWishes: async () => {
    const res = await api.get('/wishes');
    return res.data;
  },
  createWish: async (data: Partial<Wish>) => {
    const res = await api.post('/wishes', data);
    return res.data;
  },
  updateWish: async (id: string, data: Partial<Wish>) => {
    const res = await api.put(`/wishes/${id}`, data);
    return res.data;
  },
  deleteWish: async (id: string) => {
    const res = await api.delete(`/wishes/${id}`);
    return res.data;
  },
  syncWishes: async (wishes: Wish[]) => {
    const res = await api.post('/wishes/sync', { wishes });
    return res.data;
  },
};

// ─── Sync engine ─────────────────────────────────────────────────────────────
//
// Single reusable sync function with:
//   • Concurrent-sync guard (isSyncing flag)
//   • sendAll flag — true on login/register (send every wish),
//     false for periodic/trigger syncs (send only unsynced)
//   • synced_at stamped on every wish returned by the server
//   • One automatic retry after 5 s on network failure
//   • Never wipes local data on failure

let isSyncing = false;

async function doSync(sendAll: boolean): Promise<void> {
  const { isGuest, token } = useAuthStore.getState();
  if (isGuest || !token) return;

  const allWishes = useWishStore.getState().wishes;
  const wishesToSend = sendAll
    ? allWishes
    : allWishes.filter((w) => !w.synced_at);

  // Skip periodic/trigger sync when nothing needs syncing.
  if (!sendAll && wishesToSend.length === 0) return;

  // Strip synced_at (local-only field the server rejects) and normalise
  // action to lowercase to match the API contract ('watch' not 'Watch').
  const payload = wishesToSend.map(({ synced_at: _s, action, ...rest }) => ({
    ...rest,
    action: action.toLowerCase(),
  }));

  const result = await wishesApi.syncWishes(payload as Wish[]);

  // Parse the server response. The API returns:
  //   { success: true, data: Wish[], message: "..." }
  // Some endpoints wrap further: { success: true, data: { wishes: [...] } }
  // Handle both shapes so we never silently misparse the response.
  const raw = result?.data;
  const serverWishes: Wish[] | null =
    Array.isArray(raw) ? raw :
    Array.isArray(raw?.wishes) ? raw.wishes :
    Array.isArray(raw?.data) ? raw.data :
    null;

  // Safety: if the server returned an empty/unparseable response but we sent
  // wishes, do NOT wipe local data. Mark the local wishes as synced (the
  // server accepted them with 2xx) so they are not re-sent on next startup.
  if (!serverWishes || (serverWishes.length === 0 && payload.length > 0)) {
    const syncedAt = new Date().toISOString();
    useWishStore.getState().setWishes(
      useWishStore.getState().wishes.map((w) => ({ ...w, synced_at: syncedAt }))
    );
    return;
  }

  const syncedAt = new Date().toISOString();
  useWishStore.getState().setWishes(
    serverWishes.map((w) => ({ ...w, synced_at: syncedAt }))
  );
}

export async function syncWishesWithServer(sendAll = false): Promise<void> {
  if (isSyncing) return;
  isSyncing = true;

  try {
    await doSync(sendAll);
    isSyncing = false;
  } catch (err) {
    console.warn('[BuckIt] Sync failed, retrying in 5 s', err);
    // Retry once after 5 s; isSyncing stays true until retry resolves.
    setTimeout(async () => {
      try {
        await doSync(sendAll);
      } catch (retryErr) {
        console.warn('[BuckIt] Retry sync failed', retryErr);
      } finally {
        isSyncing = false;
      }
    }, 5000);
  }
}
