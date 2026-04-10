import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const BASE_URL = 'https://milleraidelivery.co.uk/api';
const N8N_BASE = 'https://walton28071973.app.n8n.cloud/webhook';

const api = axios.create({ baseURL: BASE_URL, timeout: 10000 });

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('driverToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const driverLogin = (data) => api.post('/drivers/auth/login', data);
export const getAvailableJobs = () => api.get('/drivers/jobs/available');
export const acceptJob = (id) => api.post(`/drivers/jobs/${id}/accept`);
export const rejectJob = (id) => api.post(`/drivers/jobs/${id}/reject`);
export const updateJobStatus = (id, status) => api.post(`/drivers/jobs/${id}/status`, { status });
export const getDriverEarnings = (period) => api.get(`/drivers/earnings?period=${period}`);
export const getDriverHistory = () => api.get('/drivers/history');
export const getDriverProfile = () => api.get('/drivers/profile');

// Direct n8n calls
export const updateLocation = (data) =>
  axios.post(`${N8N_BASE}/driver-location`, data).catch(() => {});

export const notifyOrderStatus = (data) =>
  axios.post(`${N8N_BASE}/order-status`, data).catch(() => {});

export default api;
