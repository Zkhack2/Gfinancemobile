import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Utilisez localhost (127.0.0.1) pour le test sur navigateur web
// Remplacez par votre IP (ex: 192.168.11.126) pour le test sur téléphone
const BASE_URL = 'http://127.0.0.1:8000/api/'; 

const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

apiClient.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default apiClient;
