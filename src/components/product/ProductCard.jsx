import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { STOCK_BAJO } from '../../config';
import { etiquetaCategoria } from '../../utils/catalog';
import { formatMedidas, formatPrecio } from '../../utils/format';
import ProductImage from '../common/ProductImage';

export default function ProductCard({ producto }) {
  const { agregarItem } = useCart();
  const agotado = producto.stock <= 0;
  const medidas = formatMedidas(producto);

  return (
    <article className="product-card">
      <Link to={`/producto/${producto.id}`} className="product-card__enlace">
        <ProductImage producto={producto} />
        <p className="product-card__categoria">{etiquetaCategoria(producto.categoria)}</p>
        <h3>{producto.nombre}</h3>
        {medidas && <p className="medidas">{medidas}</p>}
      </Link>

      <div className="product-card__pie">
        <div>
          <p className="precio">{formatPrecio(producto.precio)}</p>
          {agotado && <p className="stock stock--agotado">Agotado</p>}
          {!agotado && producto.stock <= STOCK_BAJO && (
            <p className="stock stock--bajo">Últimas {producto.stock} unidades</p>
          )}
        </div>
        <button onClick={() => agregarItem(producto)} disabled={agotado}>
          {agotado ? 'Sin stock' : 'Agregar'}
        </button>
      </div>
    </article>
  );
}
