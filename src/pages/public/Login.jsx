import { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { mensajeError } from '../../api/axiosClient';
import { ROLES } from '../../utils/roles';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Si el usuario llegó acá redirigido (ej. desde /checkout), vuelve a esa ruta.
  const rutaOrigen = location.state?.from?.pathname;

  const manejarSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setEnviando(true);
    try {
      const usuario = await login(email, password);
      const panel = usuario.rol === ROLES.ADMINISTRADOR ? '/admin' : usuario.rol === ROLES.EMPLEADO ? '/empleado' : '/';
      navigate(rutaOrigen || panel, { replace: true });
    } catch (err) {
      setError(mensajeError(err, 'No se pudo iniciar sesión.'));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="pagina-formulario">
      <h1>Iniciar sesión</h1>
      {rutaOrigen === '/checkout' && <p className="muted">Inicia sesión para terminar tu compra. Tu carrito se mantiene.</p>}
      <form className="formulario" onSubmit={manejarSubmit}>
        <label className="campo">
          Correo
          <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label className="campo">
          Contraseña
          <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" disabled={enviando}>{enviando ? 'Ingresando...' : 'Entrar'}</button>
      </form>
      <p>¿No tienes cuenta? <Link to="/registro" state={location.state}>Regístrate</Link></p>
    </div>
  );
}
