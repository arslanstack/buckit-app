import axios from 'axios';
import { useAuthStore } from '../store/useAuthStore';

const api = axios.create({ baseURL: 'https://buckit.tarkib.co.uk/api/v1' });

api.interceptors.request.use(config => {
  const token = useAuthStore.getState().token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  res => res,
  async err => {
    if (err.response?.status === 401) {
      try {
        const { data } = await api.post('/auth/refresh');
        useAuthStore.getState().setToken(data.data.authorization.token);
        err.config.headers.Authorization = `Bearer ${data.data.authorization.token}`;
        return api(err.config);
      } catch {
        useAuthStore.getState().logout();
      }
    }
    return Promise.reject(err);
  }
);

export default api;
