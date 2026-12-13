import { useAuth } from '../../context/AuthContext';
import { ROLE_LABELS } from '../../utils/roles';

export default function Profile() {
  const { usuario } = useAuth();
  return (
    <div className="pagina-formulario">
      <h1>Mi perfil</h1>
      <dl className="ficha">
        <dt>Nombre</dt><dd>{usuario.nombre}</dd>
        <dt>Correo</dt><dd>{usuario.email}</dd>
        {usuario.telefono && (<><dt>Teléfono</dt><dd>{usuario.telefono}</dd></>)}
        <dt>Tipo de cuenta</dt><dd>{ROLE_LABELS[usuario.rol]}</dd>
      </dl>
    </div>
  );
}
