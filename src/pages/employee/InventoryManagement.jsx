import { useEffect, useState } from 'react';
import { productService } from '../../api/productService';
import { mensajeError } from '../../api/axiosClient';
import { STOCK_BAJO } from '../../config';
import { etiquetaCategoria } from '../../utils/catalog';
import { formatPrecio } from '../../utils/format';
import Estado from '../../components/common/Estado';

export default function InventoryManagement() {
  const [productos, setProductos] = useState([]);
  const [stocks, setStocks] = useState({}); // id -> valor escrito en el campo
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [aviso, setAviso] = useState(null);

  useEffect(() => {
    productService
      .listar({ limite: 100, orden: 'nombre' })
      .then(({ productos }) => {
        setProductos(productos);
        setStocks(Object.fromEntries(productos.map((p) => [p.id, String(p.stock)])));
      })
      .catch((e) => setError(mensajeError(e, 'No se pudo cargar el inventario.')))
      .finally(() => setCargando(false));
  }, []);

  const guardar = async (producto) => {
    setError(null);
    setAviso(null);
    try {
      const actualizado = await productService.actualizarStock(producto.id, Number(stocks[producto.id]));
      setProductos((prev) => prev.map((p) => (p.id === producto.id ? actualizado : p)));
      setAviso(`Stock de "${actualizado.nombre}" actualizado.`);
    } catch (e) {
      setError(mensajeError(e, 'No se pudo actualizar el stock.'));
    }
  };

  return (
    <div>
      <h1>Inventario</h1>
      {cargando && <Estado tipo="cargando">Cargando inventario...</Estado>}
      {error && <Estado tipo="error">{error}</Estado>}
      {aviso && <p className="aviso aviso--ok" role="status">{aviso}</p>}

      {!cargando && (
        <div className="tabla-scroll">
          <table>
            <thead>
              <tr><th>Producto</th><th>Categoría</th><th>Precio</th><th>Stock</th><th></th></tr>
            </thead>
            <tbody>
              {productos.map((p) => {
                const modificado = stocks[p.id] !== String(p.stock);
                return (
                  <tr key={p.id} className={p.stock <= STOCK_BAJO ? 'fila-alerta' : ''}>
                    <td>{p.nombre}</td>
                    <td>{etiquetaCategoria(p.categoria)}</td>
                    <td>{formatPrecio(p.precio)}</td>
                    <td>
                      <input
                        className="input-stock"
                        type="number"
                        min="0"
                        aria-label={`Stock de ${p.nombre}`}
                        value={stocks[p.id] ?? ''}
                        onChange={(e) => setStocks({ ...stocks, [p.id]: e.target.value })}
                      />
                    </td>
                    <td>
                      <button className="boton boton--borde" disabled={!modificado || stocks[p.id] === ''} onClick={() => guardar(p)}>
                        Guardar
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
