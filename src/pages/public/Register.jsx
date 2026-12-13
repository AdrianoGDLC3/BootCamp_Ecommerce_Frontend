import { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { mensajeError } from '../../api/axiosClient';

// Registro público: el backend siempre crea usuarios con rol "client".
// Los roles de empleado/administrador se asignan desde el panel de administración, no aquí.
export default function Register() {
  const [form, setForm] = useState({ nombre: '', email: '', telefono: '', password: '' });
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const { registrarse } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const manejarCambio = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const manejarSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setEnviando(true);
    try {
      await registrarse(form);
      navigate(location.state?.from?.pathname || '/', { replace: true });
    } catch (err) {
      setError(mensajeError(err, 'No se pudo completar el registro.'));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="pagina-formulario">
      <h1>Crear cuenta</h1>
      <form className="formulario" onSubmit={manejarSubmit}>
        <label className="campo">
          Nombre completo
          <input name="nombre" autoComplete="name" value={form.nombre} onChange={manejarCambio} minLength={2} required />
        </label>
        <label className="campo">
          Correo
          <input name="email" type="email" autoComplete="email" value={form.email} onChange={manejarCambio} required />
        </label>
        <label className="campo">
          Teléfono (opcional)
          <input name="telefono" type="tel" autoComplete="tel" value={form.telefono} onChange={manejarCambio} />
        </label>
        <label className="campo">
          Contraseña (mínimo 6 caracteres)
          <input name="password" type="password" autoComplete="new-password" value={form.password} onChange={manejarCambio} minLength={6} required />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" disabled={enviando}>{enviando ? 'Creando cuenta...' : 'Crear cuenta'}</button>
      </form>
      <p>¿Ya tienes cuenta? <Link to="/login" state={location.state}>Inicia sesión</Link></p>
    </div>
  );
}
