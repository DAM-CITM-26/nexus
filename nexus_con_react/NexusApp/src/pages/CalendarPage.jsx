// src/pages/CalendarPage.jsx
import { useEffect } from 'react';
import './CalendarPages.css';
import Header from '../components/Header';
import BottomNav from '../components/BottomNav';
import TaskOverlay from '../components/TaskOverlay';
import CalendarViewTabs from '../components/CalendarViewTabs';
import WeekNavigatorStrip from '../components/WeekNavigatorStrip';
import ScheduleTimeGrid from '../components/ScheduleTimeGrid';
import { useTasksContext } from '../context/TasksContext';
import { useCalendar } from '../hooks/useCalendar';
import { COMUNIDADES_ES } from '../data/api';

export default function CalendarPage({
  festivos = [],
  cargandoFestivos = false,
  errorFestivos = null,
  onReintentarFestivos,
  region = 'ES-CT',
  onChangeRegion,
  onChangeYear,
}) {
  const { tasks, cycleStatus, cyclePriority } = useTasksContext();

  const {
    view,
    date,
    weekDays,
    hours,
    hourHeight,
    gridColumns,
    monthDays,
    weekdayHeaders,
    festivoHoy,
    activeTask,
    setActiveTaskId,
    handleSelectView,
    handleSelectDate,
    handleShiftWeek,
    handleShiftMonth,
    goToDayView,
    goToEditTask,
    goToTab,
  } = useCalendar({ tasks, festivos });

  // Actualiza el año de useFestivos automáticamente al navegar a 2027, 2025, etc.
  useEffect(() => {
    const activeYear = Number(date.split('-')[0]);
    if (activeYear && onChangeYear) {
      onChangeYear(activeYear);
    }
  }, [date, onChangeYear]);

  return (
    <div className="calendar-page">
      <Header />

      {/* Selector de Comunidad Autónoma + Estado de la API */}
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

      {/* Tira navegable de semana o cabecera de mes */}
      <WeekNavigatorStrip
        currentView={view}
        weekDays={weekDays}
        selectedIsoDate={date}
        tasks={tasks}
        festivos={festivos}
        onSelectDate={handleSelectDate}
        onShiftWeek={handleShiftWeek}
        onShiftMonth={handleShiftMonth}
      />

      {/* Banner con el nombre del festivo al seleccionar ese día */}
      {festivoHoy && (
        <div className="holiday-banner">
          🎉 Festivo: <strong>{festivoHoy.title}</strong>
        </div>
      )}

      {/* VISTA SEMANAL O DIARIA */}
      {(view === 'semanal' || view === 'diario') && (
        <ScheduleTimeGrid
          hours={hours}
          hourHeight={hourHeight}
          columns={gridColumns}
          selectedIsoDate={date}
          onSelectTask={setActiveTaskId}
          onCycleStatus={cycleStatus}
        />
      )}

      {/* VISTA MENSUAL */}
      {view === 'mensual' && (
        <div className="month-view-wrapper">
          <div className="month-weekdays-header">
            {weekdayHeaders.map((dayName) => (
              <span key={dayName} className="month-weekday-label">
                {dayName}
              </span>
            ))}
          </div>

          <div className="month-grid-container">
            {monthDays.map((mDay) =>
              mDay.isEmpty ? (
                <div key={mDay.id} className="month-cell-empty" />
              ) : (
                <button
                  key={mDay.isoDate}
                  type="button"
                  title={mDay.holiday ? `Festivo: ${mDay.holiday.title}` : ''}
                  className={`month-cell ${mDay.isSelected ? 'is-selected' : ''} ${
                    mDay.holiday ? 'is-holiday' : ''
                  }`}
                  onClick={() => goToDayView(mDay.isoDate)}
                >
                  <span className="month-day-num">{mDay.dayNumber}</span>
                  {mDay.hasTasks && <span className="month-task-dot" />}
                </button>
              )
            )}
          </div>
        </div>
      )}

      {/* Overlay de detalle de tarea */}
      {activeTask && (
        <TaskOverlay
          task={activeTask}
          onClose={() => setActiveTaskId(null)}
          onEdit={goToEditTask}
          onChangeStatus={cycleStatus}
          onChangePriority={cyclePriority}
        />
      )}

      <BottomNav activeTab="calendar" onNavigate={goToTab} />
    </div>
  );
}