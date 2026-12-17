import axios from 'axios';

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem('token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

export const errMsg = (e) => {
  const m = e.response?.data?.message;
  return Array.isArray(m) ? m.join(', ') : m || 'Terjadi kesalahan. Coba lagi.';
};
export const fmtDateTime = (v) =>
  new Date(v).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
export default api;
