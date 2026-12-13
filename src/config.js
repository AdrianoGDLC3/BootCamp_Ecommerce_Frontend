// Configuración general de la tienda
export const STORE_NAME = import.meta.env.VITE_STORE_NAME || 'Mueblería';
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

// Un producto con este stock o menos se muestra como "últimas unidades"
export const STOCK_BAJO = 3;
