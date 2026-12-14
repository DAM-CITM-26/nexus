import DayPill from './atoms/DayPill';
import Icon from './Icon';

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
  const isMonthly = currentView === 'mensual';

  // En vista mensual usamos el mes de la fecha seleccionada
  const activeDate = selectedIsoDate ? new Date(`${selectedIsoDate}T12:00:00`) : new Date();
  const headerTitle = isMonthly
    ? `${activeDate.toLocaleDateString('es-ES', { month: 'long' })} ${activeDate.getFullYear()}`
    : `${weekDays[0]?.monthName} ${weekDays[0]?.year}`;

  const handlePrev = () => {
    if (isMonthly && onShiftMonth) onShiftMonth(-1);
    else onShiftWeek(-7);
  };

  const handleNext = () => {
    if (isMonthly && onShiftMonth) onShiftMonth(1);
    else onShiftWeek(7);
  };

  return (
    <div className="week-navigator-wrapper">
      <div className="week-month-header">
        <button type="button" onClick={handlePrev} aria-label="Anterior">
          <Icon name="arrowLeft" size={16} />
        </button>
        <span className="current-month-title">{headerTitle}</span>
        <button type="button" onClick={handleNext} aria-label="Siguiente">
          <Icon name="arrow" size={16} />
        </button>
      </div>

      {/* Solo muestra la tira de 7 días en Semanal o Diario */}
      {!isMonthly && (
        <div className="week-strip-row">
          {weekDays.map((day) => {
            const dayHasTasks = tasks.some((t) => t.isoDate === day.isoDate);
            const dayHoliday = festivos.find((f) => f.isoDate === day.isoDate);

            return (
              <div
                key={day.isoDate}
                className={`week-day-slot ${dayHoliday ? 'is-holiday-slot' : ''}`}
                title={dayHoliday ? `🎉 ${dayHoliday.title}` : ''}
              >
                <DayPill
                  dayLabel={day.dayLabel}
                  dayNumber={day.dayNumber}
                  isSelected={day.isoDate === selectedIsoDate}
                  hasEvents={dayHasTasks || Boolean(dayHoliday)}
                  onClick={() => onSelectDate(day.isoDate)}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}