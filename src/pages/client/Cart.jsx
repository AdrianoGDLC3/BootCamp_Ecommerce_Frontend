import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { productService } from '../../api/productService';
import { formatPrecio } from '../../utils/format';
import CartItem from '../../components/cart/CartItem';
import Estado from '../../components/common/Estado';

// El carrito en sí es público (se puede ver y editar sin sesión).
// Solo al presionar "Ir a pagar" se exige login, redirigiendo a /checkout,
// que está protegido por <ProtectedRoute /> en las rutas.
export default function Cart() {
  const { items, actualizarCantidad, eliminarItem, sincronizar, total } = useCart();
  const { estaAutenticado } = useAuth();
  const navigate = useNavigate();

  // Al abrir el carrito se actualizan precios y stock con los datos reales del catálogo,
  // para no intentar comprar algo que cambió de precio o se agotó.
  useEffect(() => {
    const ids = items.map((i) => i.id);
    if (!ids.length) return;

    Promise.all(
      ids.map((id) => productService.obtenerPorId(id).then((p) => [id, p]).catch(() => [id, null]))
    ).then((pares) => sincronizar(new Map(pares)));
    // Solo al montar: sincronizar cambia los items y generaría un bucle
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const irAPagar = () => {
    if (!estaAutenticado) {
      // Se manda a login con la intención de volver a /checkout después.
      navigate('/login', { state: { from: { pathname: '/checkout' } } });
      return;
    }
    navigate('/checkout');
  };

  if (!items.length) {
    return (
      <div>
        <h1>Carrito</h1>
        <Estado>Tu carrito está vacío.</Estado>
        <Link to="/">Ver el catálogo</Link>
      </div>
    );
  }

  return (
    <div>
      <h1>Carrito</h1>
      <div className="cart-lista">
        {items.map((item) => (
          <CartItem
            key={item.id}
            item={item}
            onCantidadChange={actualizarCantidad}
            onEliminar={eliminarItem}
          />
        ))}
      </div>
      <div className="cart-resumen">
        <p className="total">Total: {formatPrecio(total)}</p>
        <p className="muted">El costo de despacho se coordina con la tienda según tu distrito.</p>
        <button onClick={irAPagar}>Ir a pagar</button>
      </div>
    </div>
  );
}
