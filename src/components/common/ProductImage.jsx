import { etiquetaCategoria } from '../../utils/catalog';
import { optimizarImagen } from '../../utils/images';

// Muestra la foto del producto (optimizada por Cloudinary) o, si todavía no tiene, un bloque de color según su categoría.
// "ancho" es el ancho en píxeles que se pide a Cloudinary: 600 en tarjetas, 1000 en el detalle, 160 en miniaturas.
export default function ProductImage({ producto, className = '', ancho = 600 }) {
  if (producto.imagen) {
    return (
      <img
        className={`producto-img ${className}`}
        src={optimizarImagen(producto.imagen, ancho)}
        alt={producto.nombre}
        loading="lazy"
      />
    );
  }

  return (
    <div className={`producto-img producto-img--vacia categoria-${producto.categoria} ${className}`} role="img" aria-label={`${producto.nombre} (sin foto)`}>
      <span>{etiquetaCategoria(producto.categoria)}</span>
    </div>
  );
}
