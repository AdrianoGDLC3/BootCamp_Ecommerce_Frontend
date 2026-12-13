// El backend usa nombres en inglés (name, price, _id...) y el frontend nombres en español.
// Toda la traducción vive acá: así los componentes no dependen de la forma exacta de la API.
import { fromBackendRole } from '../utils/roles';

export const adaptProduct = (p) => ({
  id: p._id,
  nombre: p.name,
  descripcion: p.description,
  precio: p.price,
  stock: p.stock ?? 0,
  imagen: p.image || null,
  categoria: p.category || 'otros',
  material: p.material || '',
  color: p.color || '',
  ancho: p.dimensions?.width,
  fondo: p.dimensions?.depth,
  alto: p.dimensions?.height,
  destacado: Boolean(p.featured),
});

export const adaptUser = (u) => ({
  id: u._id,
  nombre: u.name,
  email: u.email,
  telefono: u.phone || '',
  rol: fromBackendRole(u.role),
  activo: u.active !== false,
  creado: u.createdAt,
});

export const adaptOrder = (o) => ({
  id: o._id,
  total: o.total,
  estado: o.status,
  creado: o.createdAt,
  metodoEntrega: o.deliveryMethod,
  // Link de Mercado Pago para pagar (o volver a pagar) un pedido pendiente
  urlPago: o.paymentMethod?.paymentUrl || null,
  direccion: {
    nombre: o.shippingAddress?.fullName || '',
    telefono: o.shippingAddress?.phone || '',
    direccion: o.shippingAddress?.address || '',
    distrito: o.shippingAddress?.district || '',
    ciudad: o.shippingAddress?.city || '',
    referencia: o.shippingAddress?.reference || '',
  },
  clienteNombre: o.user?.name || '',
  clienteEmail: o.user?.email || '',
  items: (o.products || []).map((i) => ({
    id: i.product?._id || i.product,
    nombre: i.name || 'Producto',
    imagen: i.image || null,
    precio: i.price,
    cantidad: i.quantity,
  })),
});
