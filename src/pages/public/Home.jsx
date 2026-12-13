import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productService } from '../../api/productService';
import { mensajeError } from '../../api/axiosClient';
import { CATEGORIAS } from '../../utils/catalog';
import { STORE_NAME } from '../../config';
import ProductGrid from '../../components/product/ProductGrid';
import Pagination from '../../components/common/Pagination';
import Estado from '../../components/common/Estado';

const ORDENES = [
  { valor: 'novedades', etiqueta: 'Más recientes' },
  { valor: 'precio-asc', etiqueta: 'Precio: menor a mayor' },
  { valor: 'precio-desc', etiqueta: 'Precio: mayor a menor' },
  { valor: 'nombre', etiqueta: 'Nombre (A-Z)' },
];

// Página pública: cualquier visitante puede ver el catálogo sin loguearse.
// Los filtros viven en la URL (?categoria=sala&q=mesa&pagina=2) para poder compartir o recargar la búsqueda.
export default function Home() {
  const [params, setParams] = useSearchParams();
  const categoria = params.get('categoria') || '';
  const busqueda = params.get('q') || '';
  const orden = params.get('orden') || 'novedades';
  const soloDisponibles = params.get('disponibles') === '1';
  const pagina = Number(params.get('pagina')) || 1;

  const [texto, setTexto] = useState(busqueda);
  const [productos, setProductos] = useState([]);
  const [paginacion, setPaginacion] = useState({ page: 1, totalPages: 1, total: 0 });
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => setTexto(busqueda), [busqueda]);

  useEffect(() => {
    let vigente = true;
    setCargando(true);
    setError(null);

    productService
      .listar({ busqueda, categoria, orden, pagina, soloDisponibles, limite: 12 })
      .then(({ productos, paginacion }) => {
        if (!vigente) return;
        setProductos(productos);
        setPaginacion(paginacion);
      })
      .catch((e) => vigente && setError(mensajeError(e, 'No se pudo cargar el catálogo.')))
      .finally(() => vigente && setCargando(false));

    return () => { vigente = false; };
  }, [busqueda, categoria, orden, pagina, soloDisponibles]);

  // Cambia uno o varios filtros y vuelve a la primera página
  const actualizar = (cambios) => {
    const siguiente = new URLSearchParams(params);
    Object.entries({ pagina: '', ...cambios }).forEach(([clave, valor]) => {
      if (valor) siguiente.set(clave, valor);
      else siguiente.delete(clave);
    });
    setParams(siguiente);
  };

  const buscar = (e) => {
    e.preventDefault();
    actualizar({ q: texto.trim() });
  };

  return (
    <div>
      <section className="hero">
        <h1>Muebles que se quedan a vivir contigo</h1>
        <p>
          En {STORE_NAME} encuentras sala, comedor, dormitorio y oficina con las medidas a la vista,
          para que sepas si entra en tu espacio antes de comprarlo.
        </p>
      </section>

      <nav className="categorias" aria-label="Categorías">
        <button className={`categoria-chip ${!categoria ? 'activa' : ''}`} onClick={() => actualizar({ categoria: '' })}>
          Todo
        </button>
        {CATEGORIAS.map((c) => (
          <button
            key={c.valor}
            className={`categoria-chip categoria-${c.valor} ${categoria === c.valor ? 'activa' : ''}`}
            onClick={() => actualizar({ categoria: c.valor })}
          >
            {c.etiqueta}
          </button>
        ))}
      </nav>

      <form className="filtros" onSubmit={buscar}>
        <label className="campo campo--grande">
          Buscar
          <input
            type="search"
            placeholder="Ej: sofá, mesa, escritorio"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
          />
        </label>
        <label className="campo">
          Ordenar por
          <select value={orden} onChange={(e) => actualizar({ orden: e.target.value === 'novedades' ? '' : e.target.value })}>
            {ORDENES.map((o) => <option key={o.valor} value={o.valor}>{o.etiqueta}</option>)}
          </select>
        </label>
        <label className="campo campo--check">
          <input
            type="checkbox"
            checked={soloDisponibles}
            onChange={(e) => actualizar({ disponibles: e.target.checked ? '1' : '' })}
          />
          Solo con stock
        </label>
        <button type="submit">Buscar</button>
      </form>

      {cargando && <Estado tipo="cargando">Cargando muebles...</Estado>}
      {error && <Estado tipo="error">{error}</Estado>}

      {!cargando && !error && (
        <>
          <p className="muted">{paginacion.total} {paginacion.total === 1 ? 'producto' : 'productos'}</p>
          <ProductGrid productos={productos} />
          <Pagination
            pagina={paginacion.page}
            totalPaginas={paginacion.totalPages}
            onCambiar={(n) => {
              const siguiente = new URLSearchParams(params);
              siguiente.set('pagina', String(n));
              setParams(siguiente);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </>
      )}
    </div>
  );
}
