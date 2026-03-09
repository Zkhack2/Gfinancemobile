import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// NOTE: Remplacez par votre adresse IP locale pour le test sur appareil réel
const BASE_URL = 'http://192.168.11.126:8000/api/'; 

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
