import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="pagina-formulario">
      <h1>Página no encontrada</h1>
      <p>La dirección que buscas no existe o fue movida.</p>
      <Link to="/">Volver al catálogo</Link>
    </div>
  );
}
