// src/components/CalendarWidget.jsx
import Icon from './Icon';
import { useWeeklyWidget } from '../hooks/useCalendar';

export default function CalendarWidget({
  tasks = [],
  festivos = [],
  cargando = false,
  error = null,
  onReintentar,
  onOpenCalendar,
}) {
  const { title, days } = useWeeklyWidget({ tasks, festivos });

  return (
    <div className="calendar-card" onClick={onOpenCalendar}>
      <div className="calendar-card-header">
        <h2 className="calendar-title">{title}</h2>
        {cargando && <span className="holiday-loading">Cargando...</span>}
      </div>

      {error && (
        <div className="holiday-error" onClick={(e) => e.stopPropagation()}>
          <span>⚠️ Error al cargar festivos</span>
          <button type="button" onClick={onReintentar}>
            Reintentar
          </button>
        </div>
      )}

      <div className="days-row">
        {days.map((item) => (
          <div
            key={item.isoDate}
            title={item.holidayTitle ? `Festivo: ${item.holidayTitle}` : ''}
            className={`day-column ${item.isToday ? 'is-today' : ''} ${
              item.holidayTitle ? 'is-holiday' : ''
            }`}
          >
            <span className="day-label">{item.day}</span>
            <div className="day-circle">
              {item.hasEvent && (
                <span
                  className="event-dot"
                  style={{ backgroundColor: item.dotColor }}
                />
              )}
              {item.date}
            </div>
          </div>
        ))}
        <button type="button" aria-label="navegación a pestaña calendario" className="settings-btn">
          <Icon name="arrow" />
        </button>
      </div>
    </div>
  );
}