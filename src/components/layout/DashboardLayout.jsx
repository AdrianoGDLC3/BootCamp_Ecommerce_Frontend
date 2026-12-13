import { NavLink, Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ROLES, ROLE_LABELS } from '../../utils/roles';
import { STORE_NAME } from '../../config';

const enlacesEmpleado = [
  { to: '/empleado', label: 'Resumen' },
  { to: '/empleado/pedidos', label: 'Pedidos' },
  { to: '/empleado/inventario', label: 'Inventario' },
];

const enlacesAdmin = [
  { to: '/admin', label: 'Resumen general' },
  { to: '/admin/productos', label: 'Productos' },
  { to: '/admin/usuarios', label: 'Usuarios' },
  { to: '/admin/ventas', label: 'Reportes de ventas' },
];

// Layout compartido por los paneles de empleado y administrador.
// El empleado ve su sección; el administrador ve además la de administración.
export default function DashboardLayout() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();
  const esAdmin = usuario.rol === ROLES.ADMINISTRADOR;

  const cerrarSesion = () => {
    logout();
    navigate('/');
  };

  const renderEnlaces = (enlaces) =>
    enlaces.map((enlace) => (
      <NavLink key={enlace.to} to={enlace.to} end>
        {enlace.label}
      </NavLink>
    ));

  return (
    <div className="dashboard-shell">
      <aside className="dashboard-sidebar">
        <Link to="/" className="dashboard-sidebar__marca">{STORE_NAME}</Link>
        <p className="dashboard-sidebar__rol">{usuario.nombre} · {ROLE_LABELS[usuario.rol]}</p>

        <nav aria-label="Panel de gestión">
          <h2>Tienda</h2>
          {renderEnlaces(enlacesEmpleado)}
          {esAdmin && (
            <>
              <h2>Administración</h2>
              {renderEnlaces(enlacesAdmin)}
            </>
          )}
        </nav>

        <div className="dashboard-sidebar__pie">
          <Link to="/">Ver la tienda</Link>
          <button className="boton boton--borde" onClick={cerrarSesion}>Cerrar sesión</button>
        </div>
      </aside>
      <section className="dashboard-content">
        <Outlet />
      </section>
    </div>
  );
}
