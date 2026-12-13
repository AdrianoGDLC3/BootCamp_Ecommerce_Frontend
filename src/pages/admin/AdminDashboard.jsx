import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { orderService } from '../../api/orderService';
import { productService } from '../../api/productService';
import { userService } from '../../api/userService';
import { ESTADOS_PAGADOS } from '../../utils/catalog';
import { formatPrecio } from '../../utils/format';
import Estado from '../../components/common/Estado';

export default function AdminDashboard() {
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    Promise.all([orderService.listarTodos(), productService.listar({ limite: 1 }), userService.listar()])
      .then(([pedidos, { paginacion }, usuarios]) => {
        const pagados = pedidos.filter((p) => ESTADOS_PAGADOS.includes(p.estado));
        setDatos({
          ventas: pagados.reduce((acc, p) => acc + p.total, 0),
          pedidos: pedidos.length,
          pendientes: pedidos.filter((p) => p.estado === 'pending').length,
          productos: paginacion.total,
          usuarios: usuarios.length,
        });
      })
      .catch(() => setError(true));
  }, []);

  if (error) return <Estado tipo="error">No se pudo cargar el resumen.</Estado>;
  if (!datos) return <Estado tipo="cargando">Cargando resumen...</Estado>;

  return (
    <div>
      <h1>Resumen general</h1>
      <div className="indicadores">
        <Link to="/admin/ventas" className="indicador"><strong>{formatPrecio(datos.ventas)}</strong><span>Ventas pagadas</span></Link>
        <Link to="/empleado/pedidos" className="indicador"><strong>{datos.pedidos}</strong><span>Pedidos ({datos.pendientes} pendientes de pago)</span></Link>
        <Link to="/admin/productos" className="indicador"><strong>{datos.productos}</strong><span>Productos en catálogo</span></Link>
        <Link to="/admin/usuarios" className="indicador"><strong>{datos.usuarios}</strong><span>Usuarios registrados</span></Link>
      </div>
    </div>
  );
}
