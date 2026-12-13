import axiosClient from './axiosClient';
import { adaptUser } from './adapters';
import { toBackendRole } from '../utils/roles';

// Gestión de usuarios (solo administrador)
export const userService = {
  listar: async () => {
    const { data } = await axiosClient.get('/users');
    return data.users.map(adaptUser);
  },

  cambiarRol: async (id, rol) => {
    const { data } = await axiosClient.patch(`/users/${id}/role`, { role: toBackendRole(rol) });
    return adaptUser(data.user);
  },

  cambiarActivo: async (id, activo) => {
    const { data } = await axiosClient.patch(`/users/${id}/active`, { active: activo });
    return adaptUser(data.user);
  },
};
