import api from './api';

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
  }
};
