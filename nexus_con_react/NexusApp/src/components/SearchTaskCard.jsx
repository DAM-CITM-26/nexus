// src/components/SearchTaskCard.jsx
//
// Tarjeta de una tarea: título, estatus, hora (y fecha) y prioridad.
import { getStatusKey, getTaskTime, formatShortDate } from '../utils/progressData';

const STATUS_LABEL = {
  pendientes: 'Pendiente',
  proceso: 'En proceso',
  hechas: 'Hecha',
};

export default function SearchTaskCard({ task, onSelect }) {
  const statusKey = getStatusKey(task);
  const time = getTaskTime(task);
  const date = formatShortDate(task);
  const priority = task.priority ?? task.prioridad;

  return (
    <li>
      <button type="button" className="stc" onClick={() => onSelect?.(task.id)}>
        <span className="stc-title">{task.title}</span>
        <span className={`stc-status stc-status--${statusKey}`}>{STATUS_LABEL[statusKey]}</span>

        <span className="stc-when">
          <span className="stc-time">{time || '--:--'}</span>
          {date && <span className="stc-date">{date}</span>}
        </span>
        <span className="stc-priority">{priority ? String(priority) : 'Prioridad'}</span>
      </button>
    </li>
  );
}
