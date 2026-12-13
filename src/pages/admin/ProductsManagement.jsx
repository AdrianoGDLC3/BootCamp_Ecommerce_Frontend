import { useEffect, useState } from 'react';
import { productService } from '../../api/productService';
import { mensajeError } from '../../api/axiosClient';
import { CATEGORIAS, etiquetaCategoria } from '../../utils/catalog';
import { formatPrecio } from '../../utils/format';
import { validarImagen, TAMANO_MAXIMO_MB } from '../../utils/images';
import ProductImage from '../../components/common/ProductImage';
import Estado from '../../components/common/Estado';

const FORM_VACIO = {
  nombre: '', descripcion: '', precio: '', stock: '0', categoria: 'sala',
  material: '', color: '', ancho: '', fondo: '', alto: '', destacado: false,
};

// CRUD del catálogo (solo administrador). La imagen se envía como multipart y el backend la sube a Cloudinary.
export default function ProductsManagement() {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [aviso, setAviso] = useState(null);

  const [editandoId, setEditandoId] = useState(null); // null = formulario cerrado, 'nuevo' = crear
  const [form, setForm] = useState(FORM_VACIO);
  const [imagen, setImagen] = useState(null);           // archivo elegido (File)
  const [vistaPrevia, setVistaPrevia] = useState(null);   // URL temporal para mostrarlo antes de subirlo
  const [imagenActual, setImagenActual] = useState(null); // foto que ya tiene el producto (URL de Cloudinary)
  const [quitarImagen, setQuitarImagen] = useState(false);
  const [progreso, setProgreso] = useState(null);
  const [guardando, setGuardando] = useState(false);

  const cargar = () =>
    productService
      .listar({ limite: 100, orden: 'nombre' })
      .then(({ productos }) => setProductos(productos))
      .catch((e) => setError(mensajeError(e, 'No se pudo cargar el catálogo.')))
      .finally(() => setCargando(false));

  useEffect(() => {
    cargar();
  }, []);

  // Vista previa de la foto elegida; se libera la memoria al cambiarla o cerrar el formulario
  useEffect(() => {
    if (!imagen) {
      setVistaPrevia(null);
      return;
    }
    const url = URL.createObjectURL(imagen);
    setVistaPrevia(url);
    return () => URL.revokeObjectURL(url);
  }, [imagen]);

  const reiniciarImagen = (actual = null) => {
    setImagen(null);
    setImagenActual(actual);
    setQuitarImagen(false);
    setProgreso(null);
  };

  const elegirImagen = (e) => {
    const archivo = e.target.files[0];
    if (!archivo) return setImagen(null);

    const problema = validarImagen(archivo);
    if (problema) {
      setError(problema);
      e.target.value = '';
      return setImagen(null);
    }

    setError(null);
    setImagen(archivo);
    setQuitarImagen(false);
  };

  const abrirNuevo = () => {
    setForm(FORM_VACIO);
    reiniciarImagen();
    setEditandoId('nuevo');
    setError(null);
    setAviso(null);
  };

  const abrirEdicion = (p) => {
    setForm({
      nombre: p.nombre, descripcion: p.descripcion, precio: String(p.precio), stock: String(p.stock),
      categoria: p.categoria, material: p.material, color: p.color,
      ancho: p.ancho ?? '', fondo: p.fondo ?? '', alto: p.alto ?? '', destacado: p.destacado,
    });
    reiniciarImagen(p.imagen);
    setEditandoId(p.id);
    setError(null);
    setAviso(null);
  };

  const cambiar = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const guardar = async (e) => {
    e.preventDefault();
    setGuardando(true);
    setError(null);

    // Los nombres de los campos son los del backend
    const datos = new FormData();
    datos.append('name', form.nombre);
    datos.append('description', form.descripcion);
    datos.append('price', form.precio);
    datos.append('stock', form.stock);
    datos.append('category', form.categoria);
    datos.append('material', form.material);
    datos.append('color', form.color);
    datos.append('width', form.ancho);
    datos.append('depth', form.fondo);
    datos.append('height', form.alto);
    datos.append('featured', String(form.destacado));
    if (imagen) datos.append('image', imagen);
    if (quitarImagen && !imagen) datos.append('removeImage', 'true');

    try {
      setProgreso(imagen ? 0 : null);
      if (editandoId === 'nuevo') await productService.crear(datos, setProgreso);
      else await productService.actualizar(editandoId, datos, setProgreso);

      setAviso(editandoId === 'nuevo' ? 'Producto creado.' : 'Producto actualizado.');
      setEditandoId(null);
      await cargar();
    } catch (err) {
      setError(mensajeError(err, 'No se pudo guardar el producto.'));
    } finally {
      setGuardando(false);
      setProgreso(null);
    }
  };

  const eliminar = async (p) => {
    if (!window.confirm(`¿Eliminar "${p.nombre}" del catálogo? Esta acción no se puede deshacer.`)) return;
    setError(null);
    try {
      await productService.eliminar(p.id);
      setProductos((prev) => prev.filter((x) => x.id !== p.id));
      setAviso('Producto eliminado.');
    } catch (err) {
      setError(mensajeError(err, 'No se pudo eliminar el producto.'));
    }
  };

  return (
    <div>
      <div className="encabezado-pagina">
        <h1>Productos</h1>
        {!editandoId && <button onClick={abrirNuevo}>Nuevo producto</button>}
      </div>

      {error && <Estado tipo="error">{error}</Estado>}
      {aviso && <p className="aviso aviso--ok" role="status">{aviso}</p>}

      {editandoId && (
        <form className="formulario formulario--ancho" onSubmit={guardar}>
          <h2>{editandoId === 'nuevo' ? 'Nuevo producto' : 'Editar producto'}</h2>

          <label className="campo">
            Nombre
            <input name="nombre" value={form.nombre} onChange={cambiar} minLength={3} maxLength={100} required />
          </label>
          <label className="campo">
            Descripción
            <textarea name="descripcion" rows={3} value={form.descripcion} onChange={cambiar} minLength={4} maxLength={500} required />
          </label>

          <div className="fila">
            <label className="campo">
              Categoría
              <select name="categoria" value={form.categoria} onChange={cambiar}>
                {CATEGORIAS.map((c) => <option key={c.valor} value={c.valor}>{c.etiqueta}</option>)}
              </select>
            </label>
            <label className="campo">
              Precio (S/)
              <input name="precio" type="number" min="0" step="0.01" value={form.precio} onChange={cambiar} required />
            </label>
            <label className="campo">
              Stock
              <input name="stock" type="number" min="0" step="1" value={form.stock} onChange={cambiar} required />
            </label>
          </div>

          <div className="fila">
            <label className="campo">
              Material
              <input name="material" value={form.material} onChange={cambiar} placeholder="Ej: Cedro macizo" />
            </label>
            <label className="campo">
              Color
              <input name="color" value={form.color} onChange={cambiar} placeholder="Ej: Nogal" />
            </label>
          </div>

          <div className="fila">
            <label className="campo">
              Ancho (cm)
              <input name="ancho" type="number" min="0" value={form.ancho} onChange={cambiar} />
            </label>
            <label className="campo">
              Fondo (cm)
              <input name="fondo" type="number" min="0" value={form.fondo} onChange={cambiar} />
            </label>
            <label className="campo">
              Alto (cm)
              <input name="alto" type="number" min="0" value={form.alto} onChange={cambiar} />
            </label>
          </div>

          <div className="subida-foto">
            <div className="subida-foto__vista">
              {vistaPrevia || (imagenActual && !quitarImagen) ? (
                <ProductImage producto={{ nombre: form.nombre || 'Vista previa', categoria: form.categoria, imagen: vistaPrevia || imagenActual }} ancho={320} />
              ) : (
                <ProductImage producto={{ nombre: form.nombre || 'Producto', categoria: form.categoria, imagen: null }} />
              )}
            </div>

            <div className="subida-foto__campos">
              <label className="campo">
                Foto del producto (JPG, PNG o WEBP, máximo {TAMANO_MAXIMO_MB} MB)
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={elegirImagen} />
              </label>

              {editandoId !== 'nuevo' && imagenActual && !imagen && (
                <label className="campo campo--check">
                  <input type="checkbox" checked={quitarImagen} onChange={(e) => setQuitarImagen(e.target.checked)} />
                  Quitar la foto actual
                </label>
              )}

              {editandoId !== 'nuevo' && imagenActual && !imagen && !quitarImagen && (
                <p className="muted">Si no eliges otra foto se conserva la actual.</p>
              )}

              {progreso !== null && (
                <div className="progreso" role="progressbar" aria-valuenow={progreso} aria-valuemin={0} aria-valuemax={100} aria-label="Subiendo foto">
                  <div className="progreso__barra" style={{ width: `${progreso}%` }} />
                  <span>Subiendo foto... {progreso}%</span>
                </div>
              )}
            </div>
          </div>

          <label className="campo campo--check">
            <input name="destacado" type="checkbox" checked={form.destacado} onChange={cambiar} />
            Producto destacado
          </label>

          <div className="acciones">
            <button type="submit" disabled={guardando}>{guardando ? 'Guardando...' : 'Guardar producto'}</button>
            <button type="button" className="boton boton--borde" onClick={() => setEditandoId(null)}>Cancelar</button>
          </div>
        </form>
      )}

      {cargando && <Estado tipo="cargando">Cargando catálogo...</Estado>}

      {!cargando && (
        <div className="tabla-scroll">
          <table>
            <thead>
              <tr><th>Foto</th><th>Producto</th><th>Categoría</th><th>Precio</th><th>Stock</th><th></th></tr>
            </thead>
            <tbody>
              {productos.map((p) => (
                <tr key={p.id}>
                  <td className="celda-foto"><ProductImage producto={p} ancho={160} /></td>
                  <td>{p.nombre}{p.destacado && <span className="insignia insignia--info"> Destacado</span>}</td>
                  <td>{etiquetaCategoria(p.categoria)}</td>
                  <td>{formatPrecio(p.precio)}</td>
                  <td>{p.stock}</td>
                  <td className="acciones">
                    <button className="boton boton--borde" onClick={() => abrirEdicion(p)}>Editar</button>
                    <button className="boton boton--texto" onClick={() => eliminar(p)}>Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
