import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const BASE_URL = 'https://sherryl-cryptovolcanic-draftily.ngrok-free.dev/api';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'ngrok-skip-browser-warning': 'true',
  },
});

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('poolgo_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  response => response,
  error => {
    if (!error.response) {
      error.message = 'Network Error — check backend is running';
    }
    return Promise.reject(error);
  }
);

export const register = (data) => api.post('/auth/register', data);
export const login = (data) => api.post('/auth/login', data);
export const getProfile = () => api.get('/auth/profile');
export const searchRides = (params) => api.get('/rides/search', { params });
export const createRide = (data) => api.post('/rides/create', data);
export const bookRide = (data) => api.post('/rides/book', data);
export const getMyBookings = () => api.get('/rides/my-bookings');