// src/components/ProgressBarChart.jsx
//
// Gráfico de barras horizontales (solo divs + CSS). Sirve para las 4 vistas.
//
// Props:
//   rows: [{ key, label, done, total, color?, fixedValue? }]
//   mode: '%' | '#'  -> qué se ve a la derecha
//   rowHeight: alto de cada fila en px
//   showBarText: muestra "5/15" dentro de la barra
//
// Barra gris = total, barra de color (naranja por defecto) = completadas.

// Elige un paso "bonito" para el eje: máximo ~4 divisiones (20 -> 5, 15 -> 4, 6 -> 2)
function niceStep(max) {
  const steps = [1, 2, 4, 5, 10, 20, 50, 100];
  return steps.find((s) => Math.ceil(max / s) <= 4) ?? 100;
}

export default function ProgressBarChart({
  rows = [],
  mode = '%',
  rowHeight = 52,
  showBarText = false,
}) {
  const maxTotal = Math.max(1, ...rows.map((r) => r.total));
  const step = niceStep(maxTotal);
  const max = Math.ceil(maxTotal / step) * step;
  const ticks = Array.from({ length: max / step + 1 }, (_, i) => i * step);

  const pct = (v) => `${(v / max) * 100}%`;

  return (
    <div
      className="pbc"
      style={{ '--row-h': `${rowHeight}px` }}
      role="img"
      aria-label="Gráfico de progreso de tareas"
    >
      {/* Líneas discontinuas: columna central, todas las filas */}
      <div
        className="pbc-grid"
        style={{ gridRow: `1 / span ${rows.length}` }}
        aria-hidden="true"
      >
        {ticks.slice(1).map((t) => (
          <span key={t} className="pbc-gridline" style={{ left: pct(t) }} />
        ))}
      </div>

      {rows.map((r) => {
        const percent = r.total > 0 ? Math.round((r.done / r.total) * 100) : 0;
        const value =
          r.fixedValue !== undefined
            ? r.fixedValue
            : mode === '%'
            ? `${percent}%`
            : `${r.done}/${r.total}`;

        return (
          <div className="pbc-row" key={r.key}>
            <span className="pbc-day">{r.label}</span>

            <div className="pbc-track">
              <div className="pbc-bar pbc-bar--total" style={{ width: pct(r.total) }}>
                {showBarText && r.total > 0 && (
                  <span className="pbc-bar-text">{r.done}/{r.total}</span>
                )}
              </div>
              <div
                className="pbc-bar pbc-bar--done"
                style={{ width: pct(r.done), ...(r.color && { background: r.color }) }}
              />
            </div>

            <span className="pbc-value">{value}</span>
          </div>
        );
      })}

      {/* Eje X */}
      <div className="pbc-axis">
        {ticks.map((t) => (
          <span key={t} className="pbc-tick" style={{ left: pct(t) }}>{t}</span>
        ))}
      </div>
    </div>
  );
}
