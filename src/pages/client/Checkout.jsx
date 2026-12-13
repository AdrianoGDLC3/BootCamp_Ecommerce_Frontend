import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { orderService } from '../../api/orderService';
import { mensajeError } from '../../api/axiosClient';
import { formatPrecio } from '../../utils/format';
import Estado from '../../components/common/Estado';

// Ruta protegida: solo se llega aquí con sesión iniciada (ver ProtectedRoute en AppRoutes).
export default function Checkout() {
  const { items, total, vaciarCarrito } = useCart();
  const { usuario } = useAuth();
  const navigate = useNavigate();

  const [metodoEntrega, setMetodoEntrega] = useState('delivery');
  const [direccion, setDireccion] = useState({
    nombre: usuario.nombre,
    telefono: usuario.telefono || '',
    direccion: '',
    distrito: '',
    ciudad: 'Lima',
    referencia: '',
  });
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const manejarCambio = (e) => setDireccion({ ...direccion, [e.target.name]: e.target.value });

  if (!items.length) {
    return (
      <div>
        <Estado>No tienes productos en el carrito.</Estado>
        <Link to="/">Ver el catálogo</Link>
      </div>
    );
  }

  const confirmarPedido = async (e) => {
    e.preventDefault();
    setError(null);
    setEnviando(true);

    try {
      const { urlPago, mensaje } = await orderService.crearPedido({ items, total, metodoEntrega, direccion });
      vaciarCarrito();

      // Con Mercado Pago configurado se va a pagar; si no, el pedido queda pendiente y la tienda lo confirma.
      if (urlPago) {
        window.location.href = urlPago;
      } else {
        navigate('/mis-pedidos', { state: { mensaje } });
      }
    } catch (err) {
      setError(mensajeError(err, 'No se pudo crear el pedido.'));
      setEnviando(false);
    }
  };

  const esDomicilio = metodoEntrega === 'delivery';

  return (
    <div className="checkout">
      <h1>Confirmar compra</h1>

      <div className="checkout__cuerpo">
        <form className="formulario" onSubmit={confirmarPedido}>
          <fieldset className="opciones">
            <legend>¿Cómo quieres recibirlo?</legend>
            <label>
              <input type="radio" name="entrega" checked={esDomicilio} onChange={() => setMetodoEntrega('delivery')} />
              Despacho a domicilio
            </label>
            <label>
              <input type="radio" name="entrega" checked={!esDomicilio} onChange={() => setMetodoEntrega('pickup')} />
              Recojo en tienda
            </label>
          </fieldset>

          <label className="campo">
            Nombre de quien recibe
            <input name="nombre" value={direccion.nombre} onChange={manejarCambio} required />
          </label>
          <label className="campo">
            Teléfono de contacto
            <input name="telefono" type="tel" value={direccion.telefono} onChange={manejarCambio} required />
          </label>

          {esDomicilio && (
            <>
              <label className="campo">
                Dirección
                <input name="direccion" value={direccion.direccion} onChange={manejarCambio} required />
              </label>
              <div className="fila">
                <label className="campo">
                  Distrito
                  <input name="distrito" value={direccion.distrito} onChange={manejarCambio} required />
                </label>
                <label className="campo">
                  Ciudad
                  <input name="ciudad" value={direccion.ciudad} onChange={manejarCambio} />
                </label>
              </div>
              <label className="campo">
                Referencia (opcional)
                <input name="referencia" value={direccion.referencia} onChange={manejarCambio} placeholder="Ej: edificio azul, piso 3" />
              </label>
            </>
          )}

          {error && <p className="error" role="alert">{error}</p>}
          <button type="submit" disabled={enviando}>{enviando ? 'Procesando...' : 'Confirmar y pagar'}</button>
        </form>

        <aside className="resumen">
          <h2>Tu pedido</h2>
          <ul>
            {items.map((i) => (
              <li key={i.id}>
                <span>{i.cantidad} × {i.nombre}</span>
                <span>{formatPrecio(i.precio * i.cantidad)}</span>
              </li>
            ))}
          </ul>
          <p className="total">Total: {formatPrecio(total)}</p>
          <p className="muted">Pagas de forma segura con Mercado Pago. El despacho se coordina con la tienda.</p>
        </aside>
      </div>
    </div>
  );
}
