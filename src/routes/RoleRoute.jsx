import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Estado from '../components/common/Estado';

// Exige sesión iniciada Y que el rol del usuario esté dentro de "rolesPermitidos".
// Se usa para: paneles de empleado y administrador.
// (La seguridad real está en el backend: esto solo evita mostrar pantallas que no corresponden.)
export default function RoleRoute({ rolesPermitidos = [] }) {
  const { usuario, estaAutenticado, cargando } = useAuth();
  const location = useLocation();

  if (cargando) return <Estado tipo="cargando">Cargando...</Estado>;

  if (!estaAutenticado) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!rolesPermitidos.includes(usuario.rol)) {
    return <Navigate to="/acceso-denegado" replace />;
  }

  return <Outlet />;
}
