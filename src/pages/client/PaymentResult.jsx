import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { orderService } from '../../api/orderService';
import { mensajeError } from '../../api/axiosClient';
import { formatPrecio } from '../../utils/format';
import StatusBadge from '../../components/common/StatusBadge';
import Estado from '../../components/common/Estado';

const TITULOS = {
  exito: 'Gracias por tu compra',
  pendiente: 'Tu pago está pendiente',
  error: 'No se pudo completar el pago',
};

// A esta página vuelve Mercado Pago (back_urls). Trae ?external_reference=<id del pedido>.
// Le pedimos al backend que consulte el pago real; no confiamos en lo que diga la URL.
export default function PaymentResult() {
  const { resultado } = useParams();
  const [params] = useSearchParams();
  // Mercado Pago a veces devuelve la palabra "null" cuando no hay referencia
  const referencia = params.get('external_reference');
  const pedidoId = referencia && referencia !== 'null' ? referencia : null;

  const [pedido, setPedido] = useState(null);
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(Boolean(pedidoId));

  useEffect(() => {
    if (!pedidoId) return;
    let vigente = true;

    orderService
      .verificarPago(pedidoId)
      .then(({ pedido }) => vigente && setPedido(pedido))
      .catch((e) => vigente && setError(mensajeError(e, 'No se pudo verificar el pago.')))
      .finally(() => vigente && setCargando(false));

    return () => { vigente = false; };
  }, [pedidoId]);

  return (
    <div className="pagina-formulario">
      <h1>{TITULOS[resultado] || 'Resultado del pago'}</h1>

      {cargando && <Estado tipo="cargando">Verificando tu pago...</Estado>}
      {error && <Estado tipo="error">{error}</Estado>}

      {pedido && (
        <div className="tarjeta">
          <p>Pedido <strong>#{pedido.id.slice(-6).toUpperCase()}</strong></p>
          <p>Total: {formatPrecio(pedido.total)}</p>
          <p>Estado: <StatusBadge estado={pedido.estado} /></p>
          {pedido.estado === 'pending' && pedido.urlPago && (
            <p><a className="boton" href={pedido.urlPago}>Pagar ahora</a></p>
          )}
          {pedido.estado === 'pending' && resultado !== 'error' && (
            <p className="muted">Si pagaste en efectivo o por transferencia, el pedido se actualizará cuando Mercado Pago confirme el pago.</p>
          )}
        </div>
      )}

      {resultado === 'error' && <p>No se realizó ningún cobro. Puedes intentar pagar de nuevo desde "Mis pedidos".</p>}

      <p><Link to="/mis-pedidos">Ver mis pedidos</Link> · <Link to="/">Seguir comprando</Link></p>
    </div>
  );
}
