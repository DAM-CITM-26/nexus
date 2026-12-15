// src/pages/ProgressPage.jsx
import { useMemo, useState } from 'react';
import './ProgressPage.css';
import Header from '../components/Header';
import BottomNav from '../components/BottomNav';
import ProgressViewTabs from '../components/ProgressViewTabs';
import ProgressBarChart from '../components/ProgressBarChart';
import TaskStatusAccordion from '../components/TaskStatusAccordion';
import { useTasksContext } from '../context/TasksContext';
import { useCalendar } from '../hooks/useCalendar';
import {
  buildProgress,
  getPeriodLabel,
  shiftDate,
  getPeriodTasks,
  groupByStatus,
} from '../utils/progressData';

export default function ProgressPage() {
  // Igual que CalendarPage: las tareas vienen del contexto, no por props
  const { tasks } = useTasksContext();

  // useCalendar solo se usa para navegar con el BottomNav (goToTab).
  // Su "view" es la del calendario, así que NO se usa aquí.
  const { goToTab } = useCalendar({ tasks, festivos: [] });

  // Vista propia del progreso: 'anual' | 'mensual' | 'semanal' | 'diario'
  const [view, setView] = useState('semanal');

  // Fecha de referencia: de ella salen el año, mes, semana o día mostrados
  const [cursor, setCursor] = useState(() => new Date());
  // '%' o 'tareas': los dos modos de la fila "Vista"
  const [mode, setMode] = useState('%');

  const label = getPeriodLabel(view, cursor);

  // Cada vez que cambia la pestaña, la fecha o las tareas se recalculan las filas
  const { rows, rowHeight, showBarText, summary } = useMemo(
    () => buildProgress(view, tasks, cursor),
    [view, tasks, cursor]
  );

  // Tareas del periodo mostrado, agrupadas por estatus para los desplegables
  const groups = useMemo(
    () => groupByStatus(getPeriodTasks(view, tasks, cursor)),
    [view, tasks, cursor]
  );

  const summaryPct =
    summary && summary.total > 0 ? Math.round((summary.done / summary.total) * 100) : 0;

  return (
    <div className="progress-page">
      
      <Header/>


      <main className="progress-content">
              {/* Pestañas: Anual | Mensual | Semanal | Diario */}
      <ProgressViewTabs currentView={view} onSelectView={setView} />
        {/* Etiqueta del periodo con flechas para ir al anterior / siguiente */}
        <div className="progress-period">
          <button
            type="button"
            className="progress-period-btn"
            onClick={() => setCursor((d) => shiftDate(view, d, -1))}
            aria-label="Periodo anterior"
          >
            ‹
          </button>
          <p className="progress-week-label">{label}</p>
          <button
            type="button"
            className="progress-period-btn"
            onClick={() => setCursor((d) => shiftDate(view, d, 1))}
            aria-label="Periodo siguiente"
          >
            ›
          </button>
        </div>

        {/* Solo en la vista diaria: barra resumen "5 / 9   55%" */}
        {summary && (
          <div className="day-summary">
            <div className="day-summary-bar">
              <div
                className="day-summary-fill"
                style={{ width: `${summaryPct}%` }}
              />
            </div>
            <p className="day-summary-text">
              {summary.done} / {summary.total} &nbsp;&nbsp; {summaryPct}%
            </p>
          </div>
        )}

        <div className="progress-view-row">
          <span className="progress-view-title">Vista</span>
          <button
            type="button"
            className="progress-view-toggle"
            onClick={() => setMode((m) => (m === '%' ? 'tareas' : '%'))}
            aria-label="Cambiar entre porcentaje y número de tareas"
          >
            {mode === '%' ? '%' : 'Tareas'}
          </button>
        </div>

        <ProgressBarChart
          rows={rows}
          mode={mode}
          rowHeight={rowHeight}
          showBarText={showBarText}
        />

        <TaskStatusAccordion groups={groups} />
      </main>

      <BottomNav activeTab="progress" onNavigate={goToTab} />
    </div>
  );
}