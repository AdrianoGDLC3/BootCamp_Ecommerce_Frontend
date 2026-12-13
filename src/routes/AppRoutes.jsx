import { Routes, Route } from 'react-router-dom';
import { ROLES } from '../utils/roles';

import MainLayout from '../components/layout/MainLayout';
import DashboardLayout from '../components/layout/DashboardLayout';
import ProtectedRoute from './ProtectedRoute';
import RoleRoute from './RoleRoute';

import Home from '../pages/public/Home';
import ProductDetail from '../pages/public/ProductDetail';
import Login from '../pages/public/Login';
import Register from '../pages/public/Register';
import NotFound from '../pages/public/NotFound';
import AccesoDenegado from '../pages/public/AccesoDenegado';

import Cart from '../pages/client/Cart';
import Checkout from '../pages/client/Checkout';
import OrderHistory from '../pages/client/OrderHistory';
import Profile from '../pages/client/Profile';
import PaymentResult from '../pages/client/PaymentResult';

import EmployeeDashboard from '../pages/employee/EmployeeDashboard';
import OrdersManagement from '../pages/employee/OrdersManagement';
import InventoryManagement from '../pages/employee/InventoryManagement';

import AdminDashboard from '../pages/admin/AdminDashboard';
import UsersManagement from '../pages/admin/UsersManagement';
import ProductsManagement from '../pages/admin/ProductsManagement';
import SalesReports from '../pages/admin/SalesReports';

export default function AppRoutes() {
  return (
    <Routes>
      {/* ---- Zona pública: navegar y agregar al carrito NO requiere login ---- */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/producto/:id" element={<ProductDetail />} />
        <Route path="/carrito" element={<Cart />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Register />} />
        <Route path="/acceso-denegado" element={<AccesoDenegado />} />

        {/* ---- Zona protegida: cualquier usuario logueado (cliente, empleado o admin) ---- */}
        <Route element={<ProtectedRoute />}>
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/pago/:resultado" element={<PaymentResult />} />
          <Route path="/mis-pedidos" element={<OrderHistory />} />
          <Route path="/perfil" element={<Profile />} />
        </Route>
      </Route>

      {/* ---- Panel de empleado: requiere rol EMPLEADO o ADMINISTRADOR ---- */}
      <Route element={<RoleRoute rolesPermitidos={[ROLES.EMPLEADO, ROLES.ADMINISTRADOR]} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/empleado" element={<EmployeeDashboard />} />
          <Route path="/empleado/pedidos" element={<OrdersManagement />} />
          <Route path="/empleado/inventario" element={<InventoryManagement />} />
        </Route>
      </Route>

      {/* ---- Panel de administrador: requiere rol ADMINISTRADOR ---- */}
      <Route element={<RoleRoute rolesPermitidos={[ROLES.ADMINISTRADOR]} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/usuarios" element={<UsersManagement />} />
          <Route path="/admin/productos" element={<ProductsManagement />} />
          <Route path="/admin/ventas" element={<SalesReports />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
