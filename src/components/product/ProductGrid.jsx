import ProductCard from './ProductCard';
import Estado from '../common/Estado';

export default function ProductGrid({ productos }) {
  if (!productos.length) return <Estado>No encontramos muebles con esos filtros.</Estado>;
  return (
    <div className="product-grid">
      {productos.map((producto) => (
        <ProductCard key={producto.id} producto={producto} />
      ))}
    </div>
  );
}
