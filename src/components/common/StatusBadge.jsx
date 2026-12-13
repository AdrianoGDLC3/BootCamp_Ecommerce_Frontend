import { estadoPedido } from '../../utils/catalog';

export default function StatusBadge({ estado }) {
  const { etiqueta, tono } = estadoPedido(estado);
  return <span className={`insignia insignia--${tono}`}>{etiqueta}</span>;
}
