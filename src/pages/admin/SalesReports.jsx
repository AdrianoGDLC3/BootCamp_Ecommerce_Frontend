import { useEffect, useMemo, useState } from 'react';
import { orderService } from '../../api/orderService';
import { mensajeError } from '../../api/axiosClient';
import { ESTADOS_PAGADOS, ESTADOS_PEDIDO } from '../../utils/catalog';
import { formatPrecio } from '../../utils/format';
import Estado from '../../components/common/Estado';

// Los reportes se calculan en el navegador a partir de los pedidos (GET /orders).
// Solo cuentan como venta los pedidos ya pagados.
export default function SalesReports() {
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    orderService
      .listarTodos()
      .then(setPedidos)
      .catch((e) => setError(mensajeError(e, 'No se pudieron cargar los datos de ventas.')))
      .finally(() => setCargando(false));
  }, []);

  const reporte = useMemo(() => {
    const pagados = pedidos.filter((p) => ESTADOS_PAGADOS.includes(p.estado));
    const total = pagados.reduce((acc, p) => acc + p.total, 0);

    // Ventas de los últimos 6 meses
    const meses = [];
    const hoy = new Date();
    for (let i = 5; i >= 0; i--) {
      const fecha = new Date(hoy.getFullYear(), hoy.getMonth() - i, 1);
      meses.push({
        clave: `${fecha.getFullYear()}-${fecha.getMonth()}`,
        etiqueta: fecha.toLocaleDateString('es-PE', { month: 'short', year: '2-digit' }),
        total: 0,
      });
    }
    pagados.forEach((p) => {
      const f = new Date(p.creado);
      const mes = meses.find((m) => m.clave === `${f.getFullYear()}-${f.getMonth()}`);
      if (mes) mes.total += p.total;
    });

    // Productos más vendidos
    const porProducto = new Map();
    pagados.forEach((p) =>
      p.items.forEach((i) => {
        const actual = porProducto.get(i.nombre) || { nombre: i.nombre, unidades: 0, ingresos: 0 };
        actual.unidades += i.cantidad;
        actual.ingresos += i.precio * i.cantidad;
        porProducto.set(i.nombre, actual);
      })
    );
    const top = [...porProducto.values()].sort((a, b) => b.unidades - a.unidades).slice(0, 5);

    return {
      total,
      cantidad: pagados.length,
      ticket: pagados.length ? total / pagados.length : 0,
      meses,
      maxMes: Math.max(...meses.map((m) => m.total), 1),
      top,
      porEstado: ESTADOS_PEDIDO.map((e) => ({ ...e, cantidad: pedidos.filter((p) => p.estado === e.valor).length })),
    };
  }, [pedidos]);

  if (cargando) return <Estado tipo="cargando">Calculando reportes...</Estado>;
  if (error) return <Estado tipo="error">{error}</Estado>;

  return (
    <div>
      <h1>Reportes de ventas</h1>

      <div className="indicadores">
        <div className="indicador"><strong>{formatPrecio(reporte.total)}</strong><span>Total vendido</span></div>
        <div className="indicador"><strong>{reporte.cantidad}</strong><span>Pedidos pagados</span></div>
        <div className="indicador"><strong>{formatPrecio(reporte.ticket)}</strong><span>Ticket promedio</span></div>
      </div>

      <h2>Ventas por mes</h2>
      <div className="barras" role="list">
        {reporte.meses.map((m) => (
          <div key={m.clave} className="barras__fila" role="listitem">
            <span>{m.etiqueta}</span>
            <div className="barras__pista"><div className="barras__relleno" style={{ width: `${(m.total / reporte.maxMes) * 100}%` }} /></div>
            <strong>{formatPrecio(m.total)}</strong>
          </div>
        ))}
      </div>

      <h2>Muebles más vendidos</h2>
      {reporte.top.length === 0 ? (
        <Estado>Todavía no hay ventas pagadas.</Estado>
      ) : (
        <div className="tabla-scroll">
          <table>
            <thead><tr><th>Producto</th><th>Unidades</th><th>Ingresos</th></tr></thead>
            <tbody>
              {reporte.top.map((t) => (
                <tr key={t.nombre}><td>{t.nombre}</td><td>{t.unidades}</td><td>{formatPrecio(t.ingresos)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h2>Pedidos por estado</h2>
      <div className="tabla-scroll">
        <table>
          <thead><tr><th>Estado</th><th>Pedidos</th></tr></thead>
          <tbody>
            {reporte.porEstado.map((e) => (
              <tr key={e.valor}><td>{e.etiqueta}</td><td>{e.cantidad}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
