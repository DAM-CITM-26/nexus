import DayPill from './atoms/DayPill';
import Icon from './Icon';

export default function WeekNavigatorStrip({
  weekDays,
  selectedIsoDate,
  tasks,
  onSelectDate,
  onShiftWeek,
}) {
  return (
    <div className="week-navigator-wrapper">
      <div className="week-month-header">
        <button type="button" onClick={() => onShiftWeek(-7)} aria-label="Semana anterior">
          <Icon name="arrowLeft" size={16} />
        </button>
        <span className="current-month-title">
          {weekDays[0]?.monthName} {weekDays[0]?.year}
        </span>
        <button type="button" onClick={() => onShiftWeek(7)} aria-label="Semana siguiente">
          <Icon name="arrow" size={16} />
        </button>
      </div>

      <div className="week-strip-row">
        {weekDays.map((day) => {
          const dayHasTasks = tasks.some((t) => t.isoDate === day.isoDate);
          return (
            <DayPill
              key={day.isoDate}
              dayLabel={day.dayLabel}
              dayNumber={day.dayNumber}
              isSelected={day.isoDate === selectedIsoDate}
              hasEvents={dayHasTasks}
              onClick={() => onSelectDate(day.isoDate)}
            />
          );
        })}
      </div>
    </div>
  );
}