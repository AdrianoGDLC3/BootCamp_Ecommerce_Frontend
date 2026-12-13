import { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext(null);
const CLAVE_STORAGE = 'muebleria_carrito';

// Lee el carrito guardado; si está dañado, empieza vacío.
function leerCarrito() {
  try {
    const guardado = localStorage.getItem(CLAVE_STORAGE);
    return guardado ? JSON.parse(guardado) : [];
  } catch {
    return [];
  }
}

// Respeta el stock disponible (si se conoce) y un mínimo de 1 unidad.
const limitarCantidad = (cantidad, stock) => {
  const minimo = Math.max(1, Math.floor(cantidad) || 1);
  return typeof stock === 'number' ? Math.min(minimo, Math.max(stock, 1)) : minimo;
};

export function CartProvider({ children }) {
  // El carrito es público: cualquier visitante puede agregar productos sin loguearse.
  const [items, setItems] = useState(leerCarrito);

  useEffect(() => {
    localStorage.setItem(CLAVE_STORAGE, JSON.stringify(items));
  }, [items]);

  const agregarItem = (producto, cantidad = 1) => {
    if (producto.stock <= 0) return;

    setItems((prev) => {
      const existente = prev.find((i) => i.id === producto.id);
      if (existente) {
        return prev.map((i) =>
          i.id === producto.id
            ? { ...i, stock: producto.stock, cantidad: limitarCantidad(i.cantidad + cantidad, producto.stock) }
            : i
        );
      }
      return [
        ...prev,
        {
          id: producto.id,
          nombre: producto.nombre,
          precio: producto.precio,
          imagen: producto.imagen,
          categoria: producto.categoria,
          stock: producto.stock,
          cantidad: limitarCantidad(cantidad, producto.stock),
        },
      ];
    });
  };

  const actualizarCantidad = (id, cantidad) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, cantidad: limitarCantidad(cantidad, i.stock) } : i))
    );
  };

  const eliminarItem = (id) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  // Actualiza precio, stock y nombre con los datos reales del catálogo.
  // "actuales" es un Map id -> producto (o null si el producto ya no existe o no tiene stock).
  const sincronizar = (actuales) => {
    setItems((prev) =>
      prev.flatMap((i) => {
        if (!actuales.has(i.id)) return [i];
        const real = actuales.get(i.id);
        if (!real || real.stock <= 0) return [];
        return [{
          ...i,
          nombre: real.nombre,
          precio: real.precio,
          imagen: real.imagen,
          stock: real.stock,
          cantidad: limitarCantidad(i.cantidad, real.stock),
        }];
      })
    );
  };

  const vaciarCarrito = () => setItems([]);

  const total = items.reduce((acc, i) => acc + i.precio * i.cantidad, 0);
  const cantidadTotal = items.reduce((acc, i) => acc + i.cantidad, 0);

  return (
    <CartContext.Provider
      value={{ items, agregarItem, actualizarCantidad, eliminarItem, sincronizar, vaciarCarrito, total, cantidadTotal }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const contexto = useContext(CartContext);
  if (!contexto) {
    throw new Error('useCart debe usarse dentro de <CartProvider>');
  }
  return contexto;
}
