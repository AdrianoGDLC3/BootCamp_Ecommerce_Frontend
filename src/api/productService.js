import axiosClient from './axiosClient';
import { adaptProduct } from './adapters';

const configProgreso = (onProgreso) =>
  onProgreso
    ? { onUploadProgress: (e) => e.total && onProgreso(Math.round((e.loaded * 100) / e.total)) }
    : {};

// Catálogo: lectura pública. Crear/editar/borrar exige rol administrador.
export const productService = {
  // params: { busqueda, categoria, orden, pagina, limite, soloDisponibles }
  listar: async ({ busqueda, categoria, orden, pagina, limite, soloDisponibles } = {}) => {
    const ordenes = {
      novedades: { sort: 'createdAt', order: 'desc' },
      'precio-asc': { sort: 'price', order: 'asc' },
      'precio-desc': { sort: 'price', order: 'desc' },
      nombre: { sort: 'name', order: 'asc' },
    };

    const { data } = await axiosClient.get('/products', {
      params: {
        search: busqueda || undefined,
        category: categoria || undefined,
        inStock: soloDisponibles ? 'true' : undefined,
        page: pagina || 1,
        limit: limite || 12,
        ...(ordenes[orden] || ordenes.novedades),
      },
    });

    return {
      productos: data.products.map(adaptProduct),
      paginacion: data.pagination,
    };
  },

  obtenerPorId: async (id) => {
    const { data } = await axiosClient.get(`/products/${id}`);
    return adaptProduct(data.product);
  },

  // formData: FormData con name, description, price, stock, category, material, color, width, depth, height, featured, image
  // onProgreso (opcional) recibe un número 0-100 mientras se sube la foto
  crear: async (formData, onProgreso) => {
    const { data } = await axiosClient.post('/products', formData, configProgreso(onProgreso));
    return adaptProduct(data.product);
  },

  // Con formData.append('removeImage', 'true') se quita la foto actual sin poner otra
  actualizar: async (id, formData, onProgreso) => {
    const { data } = await axiosClient.put(`/products/${id}`, formData, configProgreso(onProgreso));
    return adaptProduct(data.product);
  },

  // Empleados y administradores
  actualizarStock: async (id, stock) => {
    const { data } = await axiosClient.patch(`/products/${id}/stock`, { stock });
    return adaptProduct(data.product);
  },

  eliminar: async (id) => {
    await axiosClient.delete(`/products/${id}`);
  },
};
