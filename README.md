<<<<<<< HEAD
# Mueblería - Frontend (React + Vite)

Tienda online de muebles. Se conecta al backend Node.js/Express/MongoDB del proyecto `86234-backend-ecommerce` (carpeta hermana).

## Puesta en marcha

1. Levanta el backend (`npm run seed` y `npm run dev`; escucha en `http://localhost:3000`).
2. En esta carpeta:
```bash
npm install
cp .env.example .env     # VITE_API_URL debe apuntar al backend
npm run dev              # http://localhost:5173
```
El backend debe tener `FRONTEND_URL=http://localhost:5173` (o vacío) para que CORS permita las peticiones.

Cuentas de prueba (las crea `npm run seed` en el backend): `admin@muebleria.com`, `empleado@muebleria.com` y `cliente@muebleria.com` (contraseñas en el README del backend).

## Cómo funciona el acceso

- **Navegar y armar el carrito es público.** El carrito se guarda en `localStorage` (`CartContext`) y al abrirlo se actualizan precios y stock con los datos reales del catálogo.
- **Pagar exige login.** "Ir a pagar" lleva a `/login` y, al ingresar, vuelve a `/checkout`.
- **Roles** (`src/utils/roles.js`): `CLIENTE`, `EMPLEADO`, `ADMINISTRADOR`. Equivalen a `client`, `employee` y `admin/god` del backend. El registro público siempre crea un cliente; el administrador cambia roles en `/admin/usuarios`.

| Zona | Rutas | Quién |
|---|---|---|
| Tienda | `/`, `/producto/:id`, `/carrito` | todos |
| Cuenta | `/checkout`, `/mis-pedidos`, `/perfil`, `/pago/:resultado` | usuario con sesión |
| Gestión de tienda | `/empleado`, `/empleado/pedidos`, `/empleado/inventario` | empleado y administrador |
| Administración | `/admin`, `/admin/productos`, `/admin/usuarios`, `/admin/ventas` | administrador |

## Flujo de compra

1. `Checkout` pide datos de entrega (despacho a domicilio o recojo en tienda) y llama a `POST /orders`.
2. Si el backend tiene Mercado Pago configurado (`MP_ACCESS_TOKEN`), redirige al pago. Al volver, `/pago/exito|error|pendiente` consulta `POST /orders/:id/verify` para mostrar el estado real.
3. En **Mis pedidos**, un pedido pendiente ofrece "Pagar ahora" (vuelve al link de Mercado Pago), "Ya pagué: actualizar estado" y "Cancelar pedido".
4. Sin Mercado Pago, el pedido queda **pendiente** y un empleado lo confirma en `/empleado/pedidos`.

En desarrollo (`localhost`) Mercado Pago no devuelve al cliente automáticamente: hay que pulsar "Volver al sitio" en su pantalla final.

## Fotos de productos

El administrador sube la foto desde `/admin/productos` (formulario multipart, campo `image`). El backend usa `multer` + `multer-storage-cloudinary` y guarda en MongoDB la URL de Cloudinary.

- Antes de subir, el navegador valida formato (JPG, PNG, WEBP) y tamaño (5 MB), y muestra una vista previa y una barra de progreso.
- Al editar se puede reemplazar la foto o marcar "Quitar la foto actual"; el backend borra la anterior de Cloudinary.
- Para mostrar las fotos rápido, `src/utils/images.js` pide a Cloudinary versiones recortadas 4:3 y comprimidas (`c_fill`, `q_auto`, `f_auto`) según el lugar: tarjeta, detalle o miniatura.

## Personalización

- Nombre de la tienda: `VITE_STORE_NAME` en `.env`.
- Categorías: `src/utils/catalog.js` (deben coincidir con `PRODUCT_CATEGORIES` del backend).
- Moneda: soles (`S/`) en `src/utils/format.js`; en el backend `MP_CURRENCY`.
- Los productos del seed no tienen foto: súbelas desde `/admin/productos` (el backend las guarda en Cloudinary).
=======
# BootCamp_Ecommerce_Frontend
>>>>>>> 4db1039bea3b41d26b47b4c5eb3cf27803fd3801
