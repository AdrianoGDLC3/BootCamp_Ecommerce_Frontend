import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { ROLES } from '../../utils/roles';
import { STORE_NAME } from '../../config';

export default function Navbar() {
  const { usuario, estaAutenticado, logout } = useAuth();
  const { cantidadTotal } = useCart();
  const navigate = useNavigate();

  const cerrarSesion = () => {
    logout();
    navigate('/');
  };

  const esPersonal = estaAutenticado && usuario.rol !== ROLES.CLIENTE;

  return (
    <header className="navbar">
      <Link to="/" className="navbar__marca">{STORE_NAME}</Link>

      <nav className="navbar__enlaces" aria-label="Principal">
        <NavLink to="/" end>Catálogo</NavLink>
        <NavLink to="/carrito">Carrito{cantidadTotal > 0 && <span className="navbar__contador">{cantidadTotal}</span>}</NavLink>

        {estaAutenticado && <NavLink to="/mis-pedidos">Mis pedidos</NavLink>}

        {esPersonal && (
          <Link to={usuario.rol === ROLES.ADMINISTRADOR ? '/admin' : '/empleado'}>
            Panel de gestión
          </Link>
        )}
      </nav>

      <div className="navbar__sesion">
        {estaAutenticado ? (
          <>
            <Link to="/perfil">{usuario.nombre}</Link>
            <button className="boton boton--borde" onClick={cerrarSesion}>Cerrar sesión</button>
          </>
        ) : (
          <>
            <Link to="/login">Iniciar sesión</Link>
            <Link to="/registro" className="boton">Crear cuenta</Link>
          </>
        )}
      </div>
    </header>
  );
}
