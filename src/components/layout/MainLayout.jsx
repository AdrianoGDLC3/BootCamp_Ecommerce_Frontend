import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import { STORE_NAME } from '../../config';

// Layout público: envuelve Home, detalle de producto, carrito, checkout, login, registro.
export default function MainLayout() {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="app-content">
        <Outlet />
      </main>
      <footer className="pie">
        <strong>{STORE_NAME}</strong>
        <span>Muebles para sala, comedor, dormitorio, oficina y exterior. Despacho a domicilio o recojo en tienda.</span>
      </footer>
    </div>
  );
}
