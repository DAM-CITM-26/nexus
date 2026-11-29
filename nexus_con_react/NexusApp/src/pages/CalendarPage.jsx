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

export default function CalendarPage({
  tasks,
  onCycleStatus,
  onCyclePriority,
}) {
  // 1. Leemos la vista y la fecha directamente de la URL de React Router
  const { view = 'semanal', date = '2026-10-07' } = useParams();
  const navigate = useNavigate();

  const [activeTaskId, setActiveTaskId] = useState(null);
  const activeTask = tasks.find((t) => t.id === activeTaskId) || null;

  // 2. Calculamos días y horas reales desde la API de utilidades
  const weekDays = getWeekDaysFromDate(date);
  const hours = getDayHours(7, 20); // Horas de 7:00 a 20:00 (o 0, 23 para día completo)

  // 3. Navegación mediante React Router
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

  // Columnas a mostrar en la rejilla según la ruta activa
  const visibleColumns =
    view === 'diario'
      ? weekDays.filter((d) => d.isoDate === date)
      : weekDays;

  return (
    <div className="calendar-page">
      <Header />

      {/* Molécula 1: Pestañas de vista sincronizadas con la URL */}
      <CalendarViewTabs currentView={view} onSelectView={handleSelectView} />

      {/* Molécula 2: Tira navegable de días */}
      <WeekNavigatorStrip
        weekDays={weekDays}
        selectedIsoDate={date}
        tasks={tasks}
        onSelectDate={handleSelectDate}
        onShiftWeek={handleShiftWeek}
      />

      {/* Molécula 3: Cuadrícula horaria (Semanal o Diario) */}
      {(view === 'semanal' || view === 'diario') && (
        <ScheduleTimeGrid
          hours={hours}
          columns={visibleColumns}
          selectedIsoDate={date}
          tasks={tasks}
          onSelectTask={setActiveTaskId}
          onCycleStatus={onCycleStatus}
        />
      )}

      {/* Vista Mensual (Cuadrícula de 30/31 días) */}
      {view === 'mensual' && (
        <div className="month-grid-container">
          {getMonthMatrix(
            Number(date.split('-')[0]),
            Number(date.split('-')[1]) - 1
          ).map((mDay) => (
            <button
              key={mDay.isoDate}
              type="button"
              className={`month-cell ${mDay.isoDate === date ? 'is-selected' : ''}`}
              onClick={() => navigate(`/calendar/diario/${mDay.isoDate}`)}
            >
              <span>{mDay.dayNumber}</span>
            </button>
          ))}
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

      <BottomNav activeTab="calendar" onNavigate={(tab) => navigate(`/${tab === 'home' ? '' : tab}`)} />
    </div>
  );
}