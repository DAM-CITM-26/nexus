// src/components/SettingsAccordion.jsx
//
// Lista de desplegables independientes (puede haber varios abiertos a la vez).
//
// Props:
//   sections: [{
//     id, label, icon: 'access' | 'eye' | 'bell' | 'plus',
//     defaultOpen?: boolean,
//     items: [{ id, label, onClick, active? }]   // active: true/false -> muestra ✓ si está activo
//   }]
import { useState } from 'react';

function Icon({ type }) {
  const common = { viewBox: '0 0 24 24', width: 36, height: 36, 'aria-hidden': true, fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };

  if (type === 'access') {
    return (
      <svg {...common}>
        <circle cx="12" cy="4.5" r="2" fill="currentColor" stroke="none" />
        <path d="M4 8.5h16M12 8.5V15M12 15l-3.5 6M12 15l3.5 6" strokeWidth="2.6" />
      </svg>
    );
  }
  if (type === 'eye') {
    return (
      <svg {...common}>
        <path d="M1.5 12S5.5 5 12 5s10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12z" />
        <circle cx="12" cy="12" r="3.2" />
      </svg>
    );
  }
  if (type === 'bell') {
    return (
      <svg {...common}>
        <path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15L6 16z" />
        <path d="M10 21h4" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M12 3v18M3 12h18" strokeWidth="2.4" />
    </svg>
  );
}

export default function SettingsAccordion({ sections = [] }) {
  const [open, setOpen] = useState(() =>
    Object.fromEntries(sections.map((s) => [s.id, !!s.defaultOpen]))
  );

  const toggle = (id) => setOpen((o) => ({ ...o, [id]: !o[id] }));

  return (
    <div className="sa">
      {sections.map((section) => {
        const isOpen = !!open[section.id];
        return (
          <section key={section.id} className="sa-card">
            <button
              type="button"
              className="sa-header"
              onClick={() => toggle(section.id)}
              aria-expanded={isOpen}
              aria-controls={`sa-panel-${section.id}`}
            >
              <span className="sa-icon"><Icon type={section.icon} /></span>
              <span className="sa-label">{section.label}</span>
              <span className="sa-arrow" aria-hidden="true">{isOpen ? '▲' : '▼'}</span>
            </button>

            {isOpen && (
              <ul className="sa-list" id={`sa-panel-${section.id}`}>
                {section.items.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`sa-item ${item.active ? 'is-active' : ''}`}
                      onClick={item.onClick}
                      aria-pressed={item.active === undefined ? undefined : item.active}
                    >
                      <span>{item.label}</span>
                      {item.active !== undefined && (
                        <span className="sa-check" aria-hidden="true">{item.active ? '✓' : ''}</span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
