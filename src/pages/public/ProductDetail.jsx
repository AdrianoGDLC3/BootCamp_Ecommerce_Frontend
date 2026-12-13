import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { productService } from '../../api/productService';
import { useCart } from '../../context/CartContext';
import { STOCK_BAJO } from '../../config';
import { etiquetaCategoria } from '../../utils/catalog';
import { formatMedidas, formatPrecio } from '../../utils/format';
import ProductImage from '../../components/common/ProductImage';
import Estado from '../../components/common/Estado';

export default function ProductDetail() {
  const { id } = useParams();
  const [producto, setProducto] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [noExiste, setNoExiste] = useState(false);
  const [cantidad, setCantidad] = useState(1);
  const [agregado, setAgregado] = useState(false);
  const { agregarItem } = useCart();

  useEffect(() => {
    let vigente = true;
    setCargando(true);
    setNoExiste(false);
    setAgregado(false);
    setCantidad(1);

    productService
      .obtenerPorId(id)
      .then((p) => vigente && setProducto(p))
      .catch(() => vigente && setNoExiste(true))
      .finally(() => vigente && setCargando(false));

    return () => { vigente = false; };
  }, [id]);

  if (cargando) return <Estado tipo="cargando">Cargando...</Estado>;

  if (noExiste || !producto) {
    return (
      <div>
        <Estado tipo="error">Este producto no existe o ya no está disponible.</Estado>
        <Link to="/">Volver al catálogo</Link>
      </div>
    );
  }

  const agotado = producto.stock <= 0;
  const medidas = formatMedidas(producto);

  const agregar = () => {
    agregarItem(producto, cantidad);
    setAgregado(true);
  };

  return (
    <div className="detalle-producto">
      <p className="migas"><Link to="/">Catálogo</Link> / <Link to={`/?categoria=${producto.categoria}`}>{etiquetaCategoria(producto.categoria)}</Link></p>

      <div className="detalle-producto__cuerpo">
        <ProductImage producto={producto} ancho={1000} className="detalle-producto__foto" />

        <div className="detalle-producto__info">
          <h1>{producto.nombre}</h1>
          <p className="precio precio--grande">{formatPrecio(producto.precio)}</p>
          <p>{producto.descripcion}</p>

          <dl className="ficha">
            {medidas && (<><dt>Medidas (ancho × fondo × alto)</dt><dd>{medidas}</dd></>)}
            {producto.material && (<><dt>Material</dt><dd>{producto.material}</dd></>)}
            {producto.color && (<><dt>Color</dt><dd>{producto.color}</dd></>)}
            <dt>Disponibilidad</dt>
            <dd>
              {agotado && 'Agotado'}
              {!agotado && producto.stock <= STOCK_BAJO && `Últimas ${producto.stock} unidades`}
              {!agotado && producto.stock > STOCK_BAJO && 'En stock'}
            </dd>
          </dl>

          {/* Agregar al carrito NO requiere sesión iniciada */}
          <div className="detalle-producto__compra">
            <label className="campo">
              Cantidad
              <input
                type="number"
                min="1"
                max={producto.stock}
                value={cantidad}
                disabled={agotado}
                onChange={(e) => setCantidad(Math.min(Math.max(1, Number(e.target.value) || 1), Math.max(producto.stock, 1)))}
              />
            </label>
            <button onClick={agregar} disabled={agotado}>
              {agotado ? 'Sin stock' : 'Agregar al carrito'}
            </button>
          </div>

          {agregado && (
            <p className="aviso aviso--ok" role="status">
              Agregado al carrito. <Link to="/carrito">Ver carrito</Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
