// Mensaje uniforme para cargando / error / vacío.
export default function Estado({ tipo = 'vacio', children }) {
  return (
    <p className={`estado estado--${tipo}`} role={tipo === 'error' ? 'alert' : 'status'}>
      {children}
    </p>
  );
}
