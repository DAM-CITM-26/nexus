import './CalendarPages.css';

import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import BottomNav from '../components/BottomNav';
import TaskOverlay from '../components/TaskOverlay';
import CalendarViewTabs from '../components/CalendarViewTabs';
import WeekNavigatorStrip from '../components/WeekNavigatorStrip';
import ScheduleTimeGrid from '../components/ScheduleTimeGrid';
import { getDayHours, getWeekDaysFromDate, getMonthMatrix } from '../utils/calendarApi';
import { COMUNIDADES_ES } from '../data/api';

export default function CalendarPage({
  tasks = [],
  festivos = [],
  cargandoFestivos = false,
  errorFestivos = null,
  onReintentarFestivos,
  region = 'ES-CT',
  onChangeRegion,
  onCycleStatus,
  onCyclePriority,
}) {
  const { view = 'semanal', date = '2026-12-14' } = useParams();
  const navigate = useNavigate();

  const [activeTaskId, setActiveTaskId] = useState(null);
  const activeTask = tasks.find((t) => t.id === activeTaskId) || null;

  // Cálculos de fechas y horas
  const weekDays = getWeekDaysFromDate(date);
  const hours = getDayHours(0, 23); // 24 horas completas
  const festivoHoy = festivos.find((f) => f.isoDate === date);

  // Navegación entre vistas y fechas
  const handleSelectView = (newView) => {
    navigate(`/calendar/${newView}/${date}`);
  };

  const handleSelectDate = (newIsoDate) => {
    navigate(`/calendar/${view}/${newIsoDate}`);
  };

  const handleShiftWeek = (daysOffset) => {
    const current = new Date(`${date}T12:00:00`);
    current.setDate(current.getDate() + daysOffset);
    const nextIso = current.toISOString().split('T')[0];
    navigate(`/calendar/${view}/${nextIso}`);
  };

  const visibleColumns =
    view === 'diario'
      ? weekDays.filter((d) => d.isoDate === date)
      : weekDays;

  return (
    <div className="calendar-page">
      <Header />

      {/* Barra superior: Selector de Comunidad Autónoma + Estado de la API */}
      <div className="calendar-controls-bar">
        <select
          className="region-select"
          value={region}
          onChange={(e) => onChangeRegion?.(e.target.value)}
        >
          {COMUNIDADES_ES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.name}
            </option>
          ))}
        </select>

        {cargandoFestivos && <span className="status-pill">Cargando festivos...</span>}
        {errorFestivos && (
          <button type="button" className="retry-btn" onClick={onReintentarFestivos}>
            ⚠️ Reintentar
          </button>
        )}
      </div>

      {/* Pestañas: Mensual | Semanal | Diario */}
      <CalendarViewTabs currentView={view} onSelectView={handleSelectView} />

      {/* Tira navegable de días de la semana */}
      <WeekNavigatorStrip
        weekDays={weekDays}
        selectedIsoDate={date}
        tasks={tasks}
        festivos={festivos}
        onSelectDate={handleSelectDate}
        onShiftWeek={handleShiftWeek}
      />

      {/* Banner destacado si el día activo es festivo */}
      {festivoHoy && (
        <div className="holiday-banner">
          🎉 Festivo: <strong>{festivoHoy.title}</strong>
        </div>
      )}

      {/* VISTA SEMANAL O DIARIA: Cuadrícula horaria con festivos pintados */}
      {(view === 'semanal' || view === 'diario') && (
        <ScheduleTimeGrid
          hours={hours}
          columns={visibleColumns}
          selectedIsoDate={date}
          tasks={tasks}
          festivos={festivos}
          onSelectTask={setActiveTaskId}
          onCycleStatus={onCycleStatus}
        />
      )}

      {/* VISTA MENSUAL: Cuadrícula de días con festivos y contador de tareas */}
      {view === 'mensual' && (
        <div className="month-grid-container">
          {getMonthMatrix(
            Number(date.split('-')[0]),
            Number(date.split('-')[1]) - 1
          ).map((mDay) => {
            const festivoMes = festivos.find((f) => f.isoDate === mDay.isoDate);
            const tareasMes = tasks.filter((t) => t.isoDate === mDay.isoDate);

            return (
              <button
                key={mDay.isoDate}
                type="button"
                title={festivoMes ? festivoMes.title : ''}
                className={`month-cell ${mDay.isoDate === date ? 'is-selected' : ''} ${
                  festivoMes ? 'is-holiday' : ''
                }`}
                onClick={() => navigate(`/calendar/diario/${mDay.isoDate}`)}
              >
                <span className="month-day-num">{mDay.dayNumber}</span>
                {festivoMes && (
                  <span className="month-holiday-label">{festivoMes.title}</span>
                )}
                {tareasMes.length > 0 && (
                  <span className="month-task-dot">{tareasMes.length}</span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Overlay de detalle de tarea */}
      {activeTask && (
        <TaskOverlay
          task={activeTask}
          onClose={() => setActiveTaskId(null)}
          onEdit={(t) => {
            setActiveTaskId(null);
            navigate(`/edit/${t.id}`);
          }}
          onChangeStatus={onCycleStatus}
          onChangePriority={onCyclePriority}
        />
      )}

      <BottomNav
        activeTab="calendar"
        onNavigate={(tab) => navigate(`/${tab === 'home' ? '' : tab}`)}
      />
    </div>
  );
}