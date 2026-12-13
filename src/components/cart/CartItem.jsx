import { Link } from 'react-router-dom';
import { formatPrecio } from '../../utils/format';
import ProductImage from '../common/ProductImage';

export default function CartItem({ item, onCantidadChange, onEliminar }) {
  return (
    <div className="cart-item">
      <Link to={`/producto/${item.id}`} className="cart-item__foto">
        <ProductImage producto={item} ancho={200} />
      </Link>

      <div className="cart-item__info">
        <Link to={`/producto/${item.id}`}>{item.nombre}</Link>
        <span className="muted">{formatPrecio(item.precio)} c/u</span>
      </div>

      <label className="cart-item__cantidad">
        <span className="sr-only">Cantidad de {item.nombre}</span>
        <input
          type="number"
          min="1"
          max={item.stock}
          value={item.cantidad}
          onChange={(e) => onCantidadChange(item.id, Number(e.target.value))}
        />
      </label>

      <strong className="cart-item__subtotal">{formatPrecio(item.precio * item.cantidad)}</strong>
      <button className="boton boton--texto" onClick={() => onEliminar(item.id)}>Quitar</button>
    </div>
  );
}
