import axiosClient from './axiosClient';
import { adaptOrder } from './adapters';

// Pedidos: requieren usuario autenticado (el token ya viaja por el interceptor).
export const orderService = {
  // datos: { items: [{ id, cantidad, precio }], total, metodoEntrega, direccion }
  // Devuelve { pedido, urlPago }. urlPago es null si Mercado Pago no está configurado en el backend.
  crearPedido: async ({ items, total, metodoEntrega, direccion }) => {
    const { data } = await axiosClient.post('/orders', {
      items: items.map((i) => ({ product: i.id, quantity: i.cantidad, price: i.precio })),
      total,
      deliveryMethod: metodoEntrega,
      shippingAddress: {
        fullName: direccion.nombre,
        phone: direccion.telefono,
        address: direccion.direccion,
        district: direccion.distrito,
        city: direccion.ciudad,
        reference: direccion.referencia,
      },
    });

    return {
      pedido: adaptOrder(data.order),
      urlPago: data.payment_url || data.init_point || null,
      mensaje: data.message,
    };
  },

  // Pedidos del usuario logueado
  misPedidos: async () => {
    const { data } = await axiosClient.get('/orders', { params: { mine: true } });
    return data.orders.map(adaptOrder);
  },

  // Todos los pedidos (solo empleado / administrador)
  listarTodos: async () => {
    const { data } = await axiosClient.get('/orders');
    return data.orders.map(adaptOrder);
  },

  obtenerPorId: async (id) => {
    const { data } = await axiosClient.get(`/orders/${id}`);
    return adaptOrder(data.order);
  },

  // Le pregunta el estado del pago a Mercado Pago (a través del backend)
  verificarPago: async (id) => {
    const { data } = await axiosClient.post(`/orders/${id}/verify`);
    return { pedido: adaptOrder(data.order), mensaje: data.message };
  },

  // El cliente cancela un pedido propio que todavía no pagó
  cancelar: async (id) => {
    const { data } = await axiosClient.patch(`/orders/${id}/cancel`);
    return adaptOrder(data.order);
  },

  // Empleado / administrador
  cambiarEstado: async (id, estado) => {
    const { data } = await axiosClient.patch(`/orders/${id}/status`, { status: estado });
    return adaptOrder(data.order);
  },
};
