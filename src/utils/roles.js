// Roles del frontend. El backend usa: client, employee, admin (y god, que se trata como administrador).
export const ROLES = {
  CLIENTE: 'CLIENTE',
  EMPLEADO: 'EMPLEADO',
  ADMINISTRADOR: 'ADMINISTRADOR',
};

export const ALL_ROLES = Object.values(ROLES);

export const ROLE_LABELS = {
  [ROLES.CLIENTE]: 'Cliente',
  [ROLES.EMPLEADO]: 'Empleado',
  [ROLES.ADMINISTRADOR]: 'Administrador',
};

// Rol del backend -> rol del frontend
export function fromBackendRole(role) {
  if (role === 'employee') return ROLES.EMPLEADO;
  if (role === 'admin' || role === 'god') return ROLES.ADMINISTRADOR;
  return ROLES.CLIENTE; // client, user, guest
}

// Rol del frontend -> rol del backend (para el panel de usuarios)
export function toBackendRole(rol) {
  return { CLIENTE: 'client', EMPLEADO: 'employee', ADMINISTRADOR: 'admin' }[rol];
}
