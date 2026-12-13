import { useEffect, useState } from 'react';
import { userService } from '../../api/userService';
import { mensajeError } from '../../api/axiosClient';
import { useAuth } from '../../context/AuthContext';
import { ALL_ROLES, ROLE_LABELS } from '../../utils/roles';
import { formatFecha } from '../../utils/format';
import Estado from '../../components/common/Estado';

// El administrador asigna roles (cliente / empleado / administrador) y activa o desactiva cuentas.
export default function UsersManagement() {
  const { usuario: yo } = useAuth();
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    userService
      .listar()
      .then(setUsuarios)
      .catch((e) => setError(mensajeError(e, 'No se pudieron cargar los usuarios.')))
      .finally(() => setCargando(false));
  }, []);

  const reemplazar = (actualizado) =>
    setUsuarios((prev) => prev.map((u) => (u.id === actualizado.id ? actualizado : u)));

  const cambiarRol = async (id, rol) => {
    setError(null);
    try {
      reemplazar(await userService.cambiarRol(id, rol));
    } catch (e) {
      setError(mensajeError(e, 'No se pudo cambiar el rol.'));
    }
  };

  const cambiarActivo = async (u) => {
    setError(null);
    try {
      reemplazar(await userService.cambiarActivo(u.id, !u.activo));
    } catch (e) {
      setError(mensajeError(e, 'No se pudo actualizar el usuario.'));
    }
  };

  return (
    <div>
      <h1>Usuarios</h1>
      {cargando && <Estado tipo="cargando">Cargando usuarios...</Estado>}
      {error && <Estado tipo="error">{error}</Estado>}

      {!cargando && (
        <div className="tabla-scroll">
          <table>
            <thead>
              <tr><th>Nombre</th><th>Correo</th><th>Registro</th><th>Rol</th><th>Cuenta</th></tr>
            </thead>
            <tbody>
              {usuarios.map((u) => {
                const esYo = u.id === yo.id;
                return (
                  <tr key={u.id}>
                    <td>{u.nombre}{esYo && ' (tú)'}</td>
                    <td>{u.email}</td>
                    <td>{formatFecha(u.creado)}</td>
                    <td>
                      <select
                        aria-label={`Rol de ${u.nombre}`}
                        value={u.rol}
                        disabled={esYo}
                        onChange={(e) => cambiarRol(u.id, e.target.value)}
                      >
                        {ALL_ROLES.map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
                      </select>
                    </td>
                    <td>
                      <button className="boton boton--borde" disabled={esYo} onClick={() => cambiarActivo(u)}>
                        {u.activo ? 'Desactivar' : 'Activar'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
