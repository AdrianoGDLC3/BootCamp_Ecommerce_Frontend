import { Link } from 'react-router-dom';

// Se muestra cuando un usuario autenticado intenta entrar a una sección
// que no corresponde a su rol (ej: un CLIENTE tratando de abrir /admin).
export default function AccesoDenegado() {
  return (
    <div className="pagina-formulario">
      <h1>Acceso denegado</h1>
      <p>No tienes permisos para ver esta sección.</p>
      <Link to="/">Volver al inicio</Link>
    </div>
  );
}
