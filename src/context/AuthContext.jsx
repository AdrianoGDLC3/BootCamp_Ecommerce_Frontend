import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authService } from '../api/authService';

const AuthContext = createContext(null);

function guardarSesion(token, usuario) {
  localStorage.setItem('token', token);
  localStorage.setItem('usuario', JSON.stringify(usuario));
}

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    setUsuario(null);
  }, []);

  // Al montar la app, se intenta restaurar la sesión guardada en localStorage.
  useEffect(() => {
    const token = localStorage.getItem('token');
    const usuarioGuardado = localStorage.getItem('usuario');
    if (token && usuarioGuardado) {
      try {
        setUsuario(JSON.parse(usuarioGuardado));
      } catch {
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
      }
    }
    setCargando(false);
  }, []);

  // axiosClient avisa con este evento cuando el backend responde 401 (token vencido).
  useEffect(() => {
    window.addEventListener('auth:expired', logout);
    return () => window.removeEventListener('auth:expired', logout);
  }, [logout]);

  const login = async (email, password) => {
    const { token, usuario: datosUsuario } = await authService.login(email, password);
    guardarSesion(token, datosUsuario);
    setUsuario(datosUsuario);
    return datosUsuario;
  };

  // El backend crea un CLIENTE y devuelve el token: el usuario queda con la sesión iniciada.
  const registrarse = async (datos) => {
    const { token, usuario: datosUsuario } = await authService.registro(datos);
    guardarSesion(token, datosUsuario);
    setUsuario(datosUsuario);
    return datosUsuario;
  };

  const estaAutenticado = Boolean(usuario);

  return (
    <AuthContext.Provider
      value={{ usuario, cargando, estaAutenticado, login, registrarse, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) {
    throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  }
  return contexto;
}
