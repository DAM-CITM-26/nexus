// src/pages/CalendarPage.jsx
import './CalendarPages.css';
import Header from '../components/Header';
import BottomNav from '../components/BottomNav';
import TaskOverlay from '../components/TaskOverlay';
import CalendarViewTabs from '../components/CalendarViewTabs';
import WeekNavigatorStrip from '../components/WeekNavigatorStrip';
import ScheduleTimeGrid from '../components/ScheduleTimeGrid';
import { useCalendar } from '../hooks/useCalendar';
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
  const {
    view,
    date,
    weekDays,
    hours,
    hourHeight,
    gridColumns,
    monthDays,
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

  return (
    <div className="calendar-page">
      <Header />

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

      <CalendarViewTabs currentView={view} onSelectView={handleSelectView} />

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

      {festivoHoy && (
        <div className="holiday-banner">
          🎉 Festivo: <strong>{festivoHoy.title}</strong>
        </div>
      )}

      {(view === 'semanal' || view === 'diario') && (
        <ScheduleTimeGrid
          hours={hours}
          hourHeight={hourHeight}
          columns={gridColumns}
          selectedIsoDate={date}
          onSelectTask={setActiveTaskId}
          onCycleStatus={onCycleStatus}
        />
      )}

      {view === 'mensual' && (
        <div className="month-grid-container">
          {monthDays.map((mDay) => (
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
          ))}
        </div>
      )}

      {activeTask && (
        <TaskOverlay
          task={activeTask}
          onClose={() => setActiveTaskId(null)}
          onEdit={goToEditTask}
          onChangeStatus={onCycleStatus}
          onChangePriority={onCyclePriority}
        />
      )}

      <BottomNav activeTab="calendar" onNavigate={goToTab} />
    </div>
  );
}