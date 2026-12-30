import axios from 'axios';
import { auth } from './firebase';

const envApiUrl = import.meta.env.VITE_API_URL;
if (!envApiUrl && import.meta.env.PROD) {
  console.error('VITE_API_URL is missing in production!');
}

export const api = axios.create({
  baseURL: envApiUrl ? `${envApiUrl}/api` : '/api',
  timeout: 15000,
});

api.interceptors.request.use(async (config) => {
  const user = auth.currentUser;
  if (user) {
    const token = await user.getIdToken();
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
