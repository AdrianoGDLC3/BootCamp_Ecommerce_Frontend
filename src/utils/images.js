// Formatos que acepta el backend (multer) y tamaño máximo
export const FORMATOS_IMAGEN = ['image/jpeg', 'image/png', 'image/webp'];
export const TAMANO_MAXIMO_MB = 5;

// Devuelve un mensaje de error si el archivo no sirve, o null si está bien.
// Es la misma regla del backend, pero así el usuario se entera antes de subir nada.
export function validarImagen(archivo) {
  if (!FORMATOS_IMAGEN.includes(archivo.type)) {
    return 'Formato no permitido. Usa una imagen JPG, PNG o WEBP.';
  }
  if (archivo.size > TAMANO_MAXIMO_MB * 1024 * 1024) {
    return `La imagen pesa más de ${TAMANO_MAXIMO_MB} MB. Elige una más liviana.`;
  }
  return null;
}

// Las fotos viven en Cloudinary, que puede entregarlas ya recortadas y comprimidas
// (c_fill = recorte 4:3, q_auto = calidad automática, f_auto = mejor formato para cada navegador).
// Se inserta esa transformación en la URL; si la imagen no es de Cloudinary se devuelve igual.
export function optimizarImagen(url, ancho = 600) {
  if (!url || !url.includes('res.cloudinary.com') || !url.includes('/upload/')) return url;
  const alto = Math.round((ancho * 3) / 4);
  return url.replace('/upload/', `/upload/c_fill,g_auto,w_${ancho},h_${alto},q_auto,f_auto/`);
}
