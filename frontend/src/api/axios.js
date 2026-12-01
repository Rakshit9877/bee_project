import axios from 'axios';

const getBaseUrl = () => {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  const host = window.location.hostname;
  if (host === 'localhost' || host === '127.0.0.1' || window.location.origin.includes('onrender.com')) {
    return '';
  }
  return 'https://medqueue-backend-9j6q.onrender.com';
};

export const API_BASE_URL = getBaseUrl();

const api = axios.create({
  baseURL: API_BASE_URL
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('triageapp_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const token = sessionStorage.getItem('triageapp_token');
    if (error.response && error.response.status === 401 && token) {
      sessionStorage.removeItem('triageapp_token');
      sessionStorage.removeItem('triageapp_currentUser');
    }
    return Promise.reject(error);
  }
);

export default api;
