import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { orderService } from '../../api/orderService';
import { productService } from '../../api/productService';
import { STOCK_BAJO } from '../../config';
import Estado from '../../components/common/Estado';

export default function EmployeeDashboard() {
  const [pedidos, setPedidos] = useState([]);
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    Promise.all([orderService.listarTodos(), productService.listar({ limite: 100 })])
      .then(([listaPedidos, { productos: listaProductos }]) => {
        setPedidos(listaPedidos);
        setProductos(listaProductos);
      })
      .catch(() => setError(true))
      .finally(() => setCargando(false));
  }, []);

  if (cargando) return <Estado tipo="cargando">Cargando resumen...</Estado>;
  if (error) return <Estado tipo="error">No se pudo cargar el resumen.</Estado>;

  const porCobrar = pedidos.filter((p) => p.estado === 'pending').length;
  const porPreparar = pedidos.filter((p) => p.estado === 'completed' || p.estado === 'inprogress').length;
  const porEntregar = pedidos.filter((p) => p.estado === 'shipped').length;
  const stockBajo = productos.filter((p) => p.stock <= STOCK_BAJO).length;

  return (
    <div>
      <h1>Panel de la tienda</h1>
      <div className="indicadores">
        <Link to="/empleado/pedidos" className="indicador"><strong>{porCobrar}</strong><span>Pedidos pendientes de pago</span></Link>
        <Link to="/empleado/pedidos" className="indicador"><strong>{porPreparar}</strong><span>Pagados por preparar</span></Link>
        <Link to="/empleado/pedidos" className="indicador"><strong>{porEntregar}</strong><span>En camino</span></Link>
        <Link to="/empleado/inventario" className="indicador"><strong>{stockBajo}</strong><span>Productos con stock bajo</span></Link>
      </div>
    </div>
  );
}
