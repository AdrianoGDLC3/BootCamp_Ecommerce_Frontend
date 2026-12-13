import { useEffect, useState } from 'react';
import { orderService } from '../../api/orderService';
import { mensajeError } from '../../api/axiosClient';
import { ESTADOS_PEDIDO, METODOS_ENTREGA } from '../../utils/catalog';
import { formatFecha, formatPrecio } from '../../utils/format';
import StatusBadge from '../../components/common/StatusBadge';
import Estado from '../../components/common/Estado';

export default function OrdersManagement() {
  const [pedidos, setPedidos] = useState([]);
  const [filtro, setFiltro] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [guardando, setGuardando] = useState(null);

  useEffect(() => {
    orderService
      .listarTodos()
      .then(setPedidos)
      .catch((e) => setError(mensajeError(e, 'No se pudieron cargar los pedidos.')))
      .finally(() => setCargando(false));
  }, []);

  const cambiarEstado = async (id, estado) => {
    setGuardando(id);
    setError(null);
    try {
      const actualizado = await orderService.cambiarEstado(id, estado);
      setPedidos((prev) => prev.map((p) => (p.id === id ? actualizado : p)));
    } catch (e) {
      setError(mensajeError(e, 'No se pudo actualizar el pedido.'));
    } finally {
      setGuardando(null);
    }
  };

  const visibles = filtro ? pedidos.filter((p) => p.estado === filtro) : pedidos;

  return (
    <div>
      <h1>Pedidos</h1>

      <label className="campo campo--corto">
        Filtrar por estado
        <select value={filtro} onChange={(e) => setFiltro(e.target.value)}>
          <option value="">Todos</option>
          {ESTADOS_PEDIDO.map((e) => <option key={e.valor} value={e.valor}>{e.etiqueta}</option>)}
        </select>
      </label>

      {cargando && <Estado tipo="cargando">Cargando pedidos...</Estado>}
      {error && <Estado tipo="error">{error}</Estado>}
      {!cargando && visibles.length === 0 && <Estado>No hay pedidos para mostrar.</Estado>}

      <div className="lista-tarjetas">
        {visibles.map((p) => (
          <article key={p.id} className="tarjeta">
            <header className="tarjeta__cabecera">
              <div>
                <strong>#{p.id.slice(-6).toUpperCase()}</strong>
                <span className="muted"> · {formatFecha(p.creado)} · {p.clienteNombre}</span>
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

            <p className="muted">
              {METODOS_ENTREGA[p.metodoEntrega]} · {p.direccion.nombre} · {p.direccion.telefono}
              {p.metodoEntrega === 'delivery' && (
                <><br />{p.direccion.direccion}, {p.direccion.distrito}{p.direccion.ciudad ? `, ${p.direccion.ciudad}` : ''}{p.direccion.referencia ? ` (${p.direccion.referencia})` : ''}</>
              )}
            </p>

            <footer className="tarjeta__pie">
              <strong>Total: {formatPrecio(p.total)}</strong>
              <label className="campo campo--en-linea">
                Estado
                <select value={p.estado} disabled={guardando === p.id} onChange={(e) => cambiarEstado(p.id, e.target.value)}>
                  {ESTADOS_PEDIDO.map((e) => <option key={e.valor} value={e.valor}>{e.etiqueta}</option>)}
                </select>
              </label>
            </footer>
          </article>
        ))}
      </div>
    </div>
  );
}
