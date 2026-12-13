import axiosClient from './axiosClient';
import { adaptUser } from './adapters';

export const authService = {
  // POST /users/login -> { user, token }
  login: async (email, password) => {
    const { data } = await axiosClient.post('/users/login', { email, password });
    return { token: data.token, usuario: adaptUser(data.user) };
  },

  // POST /users -> crea un CLIENTE y devuelve { user, token } (la sesión queda iniciada)
  registro: async ({ nombre, email, password, telefono }) => {
    const { data } = await axiosClient.post('/users', {
      name: nombre,
      email,
      password,
      phone: telefono || undefined,
    });
    return { token: data.token, usuario: adaptUser(data.user) };
  },

  // GET /users/me
  perfil: async () => {
    const { data } = await axiosClient.get('/users/me');
    return adaptUser(data.user);
  },
};
