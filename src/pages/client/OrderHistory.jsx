import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { orderService } from '../../api/orderService';
import { mensajeError } from '../../api/axiosClient';
import { formatFecha, formatPrecio } from '../../utils/format';
import { METODOS_ENTREGA } from '../../utils/catalog';
import StatusBadge from '../../components/common/StatusBadge';
import Estado from '../../components/common/Estado';

export default function OrderHistory() {
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [aviso, setAviso] = useState(null);
  const [trabajando, setTrabajando] = useState(null); // id del pedido con una acción en curso
  const { state } = useLocation();

  useEffect(() => {
    orderService
      .misPedidos()
      .then(setPedidos)
      .catch((e) => setError(mensajeError(e, 'No se pudieron cargar tus pedidos.')))
      .finally(() => setCargando(false));
  }, []);

  const reemplazar = (actualizado) =>
    setPedidos((prev) => prev.map((p) => (p.id === actualizado.id ? { ...p, ...actualizado } : p)));

  // Consulta a Mercado Pago (a través del backend) el estado del pago de un pedido pendiente
  const verificar = async (id) => {
    setTrabajando(id);
    setError(null);
    setAviso(null);
    try {
      const { pedido, mensaje } = await orderService.verificarPago(id);
      reemplazar(pedido);
      setAviso(mensaje || (pedido.estado === 'pending' ? 'El pago todavía no se ha registrado.' : 'Estado del pedido actualizado.'));
    } catch (e) {
      setError(mensajeError(e, 'No se pudo verificar el pago.'));
    } finally {
      setTrabajando(null);
    }
  };

  const cancelar = async (id) => {
    if (!window.confirm('¿Cancelar este pedido? Esta acción no se puede deshacer.')) return;
    setTrabajando(id);
    setError(null);
    setAviso(null);
    try {
      reemplazar(await orderService.cancelar(id));
      setAviso('Pedido cancelado.');
    } catch (e) {
      setError(mensajeError(e, 'No se pudo cancelar el pedido.'));
    } finally {
      setTrabajando(null);
    }
  };

  return (
    <div>
      <h1>Mis pedidos</h1>
      {state?.mensaje && <p className="aviso aviso--ok" role="status">{state.mensaje}</p>}
      {aviso && <p className="aviso aviso--ok" role="status">{aviso}</p>}

      {cargando && <Estado tipo="cargando">Cargando...</Estado>}
      {error && <Estado tipo="error">{error}</Estado>}
      {!cargando && pedidos.length === 0 && !error && (
        <Estado>Aún no tienes pedidos. <Link to="/">Explora el catálogo</Link></Estado>
      )}

      <div className="lista-tarjetas">
        {pedidos.map((p) => (
          <article key={p.id} className="tarjeta">
            <header className="tarjeta__cabecera">
              <div>
                <strong>Pedido #{p.id.slice(-6).toUpperCase()}</strong>
                <span className="muted"> · {formatFecha(p.creado)}</span>
              </div>
              <StatusBadge estado={p.estado} />
            </header>

            <ul className="lineas">
              {p.items.map((i) => (
                <li key={i.id}>
                  <span>{i.cantidad} × {i.nombre}</span>
                  <span>{formatPrecio(i.precio * i.cantidad)}</span>
                </li>
              ))}
            </ul>

            <footer className="tarjeta__pie">
              <span className="muted">
                {METODOS_ENTREGA[p.metodoEntrega]}
                {p.metodoEntrega === 'delivery' && p.direccion.direccion ? ` · ${p.direccion.direccion}, ${p.direccion.distrito}` : ''}
              </span>
              <strong>Total: {formatPrecio(p.total)}</strong>
            </footer>

            {p.estado === 'pending' && (
              <div className="acciones">
                {p.urlPago && <a className="boton" href={p.urlPago}>Pagar ahora</a>}
                <button className="boton boton--borde" disabled={trabajando === p.id} onClick={() => verificar(p.id)}>
                  {trabajando === p.id ? 'Consultando...' : 'Ya pagué: actualizar estado'}
                </button>
                <button className="boton boton--texto" disabled={trabajando === p.id} onClick={() => cancelar(p.id)}>
                  Cancelar pedido
                </button>
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
