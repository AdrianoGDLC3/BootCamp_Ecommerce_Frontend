import axios from 'axios';
import { API_URL } from '../config';

// Instancia central de axios apuntando al backend Node.js (Express).
// La URL sale de la variable de entorno VITE_API_URL (ver .env.example).
const axiosClient = axios.create({ baseURL: API_URL });

// Adjunta el token JWT (si existe) a cada request saliente.
axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});


axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem('token')) {
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
      window.dispatchEvent(new Event('auth:expired'));
    }
    return Promise.reject(error);
  }
);

// Mensaje legible para mostrar al usuario a partir de un error de axios.
export function mensajeError(error, porDefecto = 'Ocurrió un error. Inténtalo nuevamente.') {
  const data = error.response?.data;
  if (data?.errors?.length) return data.errors.join('. ');
  if (data?.message) return data.message;
  if (!error.response) return 'No se pudo conectar con el servidor.';
  return porDefecto;
}

export default axiosClient;
