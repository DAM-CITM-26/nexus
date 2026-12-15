// src/components/TaskStatusAccordion.jsx
//
// Tres desplegables (Hechas / En Proceso / Pendientes) con las tareas del gráfico.
// Cada tarea muestra su título y, a su lado, la fecha.
//
// Props:
//   groups: { hechas: [], proceso: [], pendientes: [] }
import { useState } from 'react';
import { formatShortDate } from '../utils/progressData';

const SECTIONS = [
  { id: 'hechas', label: 'Hechas', icon: 'check' },
  { id: 'proceso', label: 'En Proceso', icon: 'dots' },
  { id: 'pendientes', label: 'Pendientes', icon: 'target' },
];

function Icon({ type }) {
  if (type === 'check') {
    return (
      <svg viewBox="0 0 24 24" width="34" height="34" aria-hidden="true">
        <path d="M3 13l6 6L21 6" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (type === 'dots') {
    return <span className="tsa-dots" aria-hidden="true">•••</span>;
  }
  return (
    <svg viewBox="0 0 24 24" width="34" height="34" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M12 1v7M12 16v7M1 12h7M16 12h7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default function TaskStatusAccordion({ groups }) {
  // "Hechas" abierta por defecto, como en el diseño
  const [open, setOpen] = useState({ hechas: true });

  const toggle = (id) => setOpen((o) => ({ ...o, [id]: !o[id] }));

  return (
    <section className="tsa">
      {SECTIONS.map(({ id, label, icon }) => {
        const list = groups?.[id] ?? [];
        const isOpen = !!open[id];

        return (
          <div key={id} className={`tsa-item tsa-item--${id}`}>
            <button
              type="button"
              className="tsa-header"
              onClick={() => toggle(id)}
              aria-expanded={isOpen}
              aria-controls={`tsa-panel-${id}`}
            >
              <span className="tsa-icon"><Icon type={icon} /></span>
              <span className="tsa-label">{label}</span>
              <span className="tsa-arrow" aria-hidden="true">{isOpen ? '▲' : '▼'}</span>
            </button>

            {isOpen && (
              <ul className="tsa-list" id={`tsa-panel-${id}`}>
                {list.length === 0 && <li className="tsa-empty">Sin tareas</li>}
                {list.map((t) => (
                  <li key={t.id} className="tsa-task">
                    <span className="tsa-task-title">{t.title}</span>
                    <span className="tsa-task-date">{formatShortDate(t)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </section>
  );
}
