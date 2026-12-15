// src/components/ProgressBarChart.jsx
//
// Gráfico de barras horizontales (solo divs + CSS). Sirve para las 4 vistas.
//
// Props:
//   rows: [{ key, label, done, total, color?, fixedValue? }]
//   mode: '%' | 'tareas'  -> '%': barras por nº de tareas y % a la derecha
//                            'tareas': barras al 100% y hechas/total a la derecha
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
  // Ancho de la columna de etiquetas según la más larga
  // (semanal/anual: 'lun' -> 44px · mensual/diario: 'Important' -> ~104px)
  const longestLabel = Math.max(...rows.map((r) => r.label.length), 3);
  const labelWidth = Math.max(44, longestLabel * 10 + 14);

  const isTasks = mode === 'tareas';

  let max;
  let ticks;
  if (isTasks) {
    // Vista "Tareas": cada barra ocupa el 100% (gris = total del día)
    // y el eje de abajo es un porcentaje.
    max = 100;
    ticks = [0, 25, 50, 75, 100];
  } else {
    // Vista "%": el eje son números de tareas y el último es el máximo real
    // (ej. 15 -> 0, 4, 8, 12, 15 · 20 -> 0, 5, 10, 15, 20 · 6 -> 0, 2, 4, 6)
    const maxTotal = Math.max(1, ...rows.map((r) => r.total));
    const step = niceStep(maxTotal);
    max = maxTotal;
    ticks = [];
    for (let t = 0; t < max; t += step) ticks.push(t);
    // Si el último múltiplo queda pegado al máximo, se quita para que no se amontonen
    if (ticks.length > 1 && max - ticks[ticks.length - 1] < step * 0.5) ticks.pop();
    ticks.push(max);
  }

  const pct = (v) => `${(v / max) * 100}%`;
  const tickLabel = (t) => (isTasks ? `${t}%` : t);

  return (
    <div
      className="pbc"
      style={{ '--row-h': `${rowHeight}px`, '--label-w': `${labelWidth}px` }}
      role="img"
      aria-label="Gráfico de progreso de tareas"
    >
      {/* Líneas discontinuas: columna central, todas las filas */}
      <div className="pbc-grid" aria-hidden="true">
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
              <div className="pbc-bar pbc-bar--total" style={{ width: isTasks ? (r.total > 0 ? '100%' : '0%') : pct(r.total) }}>
                {showBarText && !isTasks && r.total > 0 && (
                  <span className="pbc-bar-text">{r.done}/{r.total}</span>
                )}
              </div>
              <div
                className="pbc-bar pbc-bar--done"
                style={{
                  width: isTasks
                    ? `${r.total > 0 ? (r.done / r.total) * 100 : 0}%`
                    : pct(r.done),
                  ...(r.color && { background: r.color }),
                }}
              />
            </div>

            <span className="pbc-value">{value}</span>
          </div>
        );
      })}

      {/* Eje X */}
      <div className="pbc-axis">
        {ticks.map((t) => (
          <span key={t} className="pbc-tick" style={{ left: pct(t) }}>{tickLabel(t)}</span>
        ))}
      </div>
    </div>
  );
}
