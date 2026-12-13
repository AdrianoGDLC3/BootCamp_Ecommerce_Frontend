// Categorías de la mueblería (deben coincidir con PRODUCT_CATEGORIES del backend)
export const CATEGORIAS = [
  { valor: 'sala', etiqueta: 'Sala' },
  { valor: 'comedor', etiqueta: 'Comedor' },
  { valor: 'dormitorio', etiqueta: 'Dormitorio' },
  { valor: 'oficina', etiqueta: 'Oficina' },
  { valor: 'cocina', etiqueta: 'Cocina' },
  { valor: 'exterior', etiqueta: 'Exterior' },
  { valor: 'decoracion', etiqueta: 'Decoración' },
  { valor: 'otros', etiqueta: 'Otros' },
];

export const etiquetaCategoria = (valor) =>
  CATEGORIAS.find((c) => c.valor === valor)?.etiqueta || 'Otros';

// Estados de un pedido (deben coincidir con ORDER_STATUSES del backend)
export const ESTADOS_PEDIDO = [
  { valor: 'pending', etiqueta: 'Pendiente de pago', tono: 'aviso' },
  { valor: 'completed', etiqueta: 'Pagado', tono: 'ok' },
  { valor: 'inprogress', etiqueta: 'En preparación', tono: 'info' },
  { valor: 'shipped', etiqueta: 'En camino', tono: 'info' },
  { valor: 'delivered', etiqueta: 'Entregado', tono: 'ok' },
  { valor: 'cancelled', etiqueta: 'Cancelado', tono: 'error' },
];

export const estadoPedido = (valor) =>
  ESTADOS_PEDIDO.find((e) => e.valor === valor) || { valor, etiqueta: valor, tono: 'info' };

// Estados en los que el pedido ya está pagado
export const ESTADOS_PAGADOS = ['completed', 'inprogress', 'shipped', 'delivered'];

export const METODOS_ENTREGA = {
  delivery: 'Despacho a domicilio',
  pickup: 'Recojo en tienda',
};
