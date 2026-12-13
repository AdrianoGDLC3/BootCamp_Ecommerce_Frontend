const moneda = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' });

export const formatPrecio = (valor) => moneda.format(Number(valor) || 0);

export const formatFecha = (fecha) =>
  fecha
    ? new Date(fecha).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' })
    : '';

// Medidas en centímetros: "180 × 90 × 75 cm" (ancho × fondo × alto)
export function formatMedidas(producto) {
  const { ancho, fondo, alto } = producto;
  const partes = [ancho, fondo, alto].filter((m) => m !== undefined && m !== null);
  return partes.length ? `${partes.join(' × ')} cm` : '';
}
