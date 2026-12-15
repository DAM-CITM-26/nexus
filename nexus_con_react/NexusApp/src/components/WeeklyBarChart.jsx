// src/components/WeeklyBarChart.jsx
//
// Gráfico de barras horizontales hecho solo con divs + CSS (sin librerías).
//
// Props:
//   data: [{ label: 'lun', done: 5, total: 5 }, ...]
//   mode: '%' | '#'  -> qué se muestra a la derecha de cada barra
//
// Idea clave:
//   - La barra gris mide  total / max  del ancho del track.
//   - La barra naranja (encima) mide  done / max  del ancho.
//   - Las líneas discontinuas y los números del eje X salen de los "ticks" (0, 5, 10...).
export default function WeeklyBarChart({ data = [], mode = '%' }) {
  const STEP = 5;
  const maxTotal = Math.max(0, ...data.map((d) => d.total));
  // El eje llega al múltiplo de 5 inmediato superior (mínimo 5)
  const max = Math.max(STEP, Math.ceil(maxTotal / STEP) * STEP);
  const ticks = Array.from({ length: max / STEP + 1 }, (_, i) => i * STEP);

  const pct = (value) => `${(value / max) * 100}%`;

  return (
    <div className="wbc" role="img" aria-label="Progreso semanal de tareas por día">
      {/* Líneas verticales discontinuas (ocupan la columna central de todas las filas) */}
      <div className="wbc-grid" aria-hidden="true">
        {ticks.slice(1).map((t) => (
          <span key={t} className="wbc-gridline" style={{ left: pct(t) }} />
        ))}
      </div>

      {/* Una fila por día */}
      {data.map((d) => {
        const percent = d.total > 0 ? Math.round((d.done / d.total) * 100) : 0;
        return (
          <div className="wbc-row" key={d.label}>
            <span className="wbc-day">{d.label}</span>

            <div className="wbc-track">
              {/* gris = total de tareas del día */}
              <div className="wbc-bar wbc-bar--total" style={{ width: pct(d.total) }}>
                {d.total > 0 && (
                  <span className="wbc-bar-text">
                    {d.done}/{d.total}
                  </span>
                )}
              </div>
              {/* naranja = completadas */}
              <div className="wbc-bar wbc-bar--done" style={{ width: pct(d.done) }} />
            </div>

            <span className="wbc-value">
              {mode === '%' ? `${percent}%` : `${d.done}/${d.total}`}
            </span>
          </div>
        );
      })}

      {/* Eje X: 0 5 10 15 20 */}
      <div className="wbc-axis">
        {ticks.map((t) => (
          <span key={t} className="wbc-tick" style={{ left: pct(t) }}>
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}
