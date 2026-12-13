import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Estado from '../components/common/Estado';

// Exige sesión iniciada, sin importar el rol.
// Se usa para: checkout, resultado de pago, "mis pedidos", perfil.
export default function ProtectedRoute() {
  const { estaAutenticado, cargando } = useAuth();
  const location = useLocation();

  if (cargando) return <Estado tipo="cargando">Cargando...</Estado>;

  if (!estaAutenticado) {
    // Se guarda la ruta de origen para volver ahí después de loguearse
    // (ej: el usuario intentó pagar el carrito -> vuelve al checkout).
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}
