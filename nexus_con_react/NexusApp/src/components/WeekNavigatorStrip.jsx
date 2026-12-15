// src/components/WeekNavigatorStrip.jsx
import DayPill from './atoms/DayPill';
import Icon from './Icon';
import { useWeekNavigator } from '../hooks/useCalendar';

export default function WeekNavigatorStrip({
  currentView = 'semanal',
  weekDays = [],
  selectedIsoDate,
  tasks = [],
  festivos = [],
  onSelectDate,
  onShiftWeek,
  onShiftMonth,
}) {
  const { isMonthly, headerTitle, stripDays, handlePrev, handleNext } =
    useWeekNavigator({
      currentView,
      weekDays,
      selectedIsoDate,
      tasks,
      festivos,
      onShiftWeek,
      onShiftMonth,
    });

  return (
    <div className="week-navigator-wrapper">
      <div className="week-month-header">
        <button type="button" onClick={handlePrev} aria-label="Anterior">
          <Icon name="arrowLeft" aria-label="semana anterior" size={16} />
        </button>
        <span className="current-month-title">{headerTitle}</span>
        <button type="button" onClick={handleNext} aria-label="siguiente semana">
          <Icon name="arrow" size={16} />
        </button>
      </div>

      {!isMonthly && (
        <div className="week-strip-row">
          {stripDays.map((day) => (
            <div
              key={day.isoDate}
              className={`week-day-slot ${day.holidayTitle ? 'is-holiday-slot' : ''}`}
              title={day.holidayTitle ? `🎉 ${day.holidayTitle}` : ''}
            >
              <DayPill
                dayLabel={day.dayLabel}
                dayNumber={day.dayNumber}
                isSelected={day.isSelected}
                hasEvents={day.hasEvents}
                onClick={() => onSelectDate(day.isoDate)}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}