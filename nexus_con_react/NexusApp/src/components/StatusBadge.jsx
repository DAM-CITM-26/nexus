const STATUS_LABELS = {
  hecho: 'Hecho',
  pendiente: 'Pendiente',
  en_proceso: 'En proceso',
};

export default function StatusBadge({ status, onChangeStatus }) {
  return (
    <button
      type="button"
      className={`badge status-badge status-${status}`}
      onClick={(e) => {
        e.stopPropagation();
        onChangeStatus?.(status);
      }}
    >
      {STATUS_LABELS[status] || status}
    </button>
  );
}