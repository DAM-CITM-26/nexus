// src/components/CalendarWidget.jsx
import Icon from './Icon';

const PRIORITY_COLORS = {
  importante: '#ef4444',
  no_urgente: '#00bcd4',
  descartable: '#4caf50',
};

function getCurrentWeekDays(tasks = [], festivos = []) {
  const today = new Date();
  const dayOfWeek = today.getDay(); // 0 (Dom) - 6 (Sáb)
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

  const monday = new Date(today);
  monday.setDate(today.getDate() + diffToMonday);

  const dayFormatter = new Intl.DateTimeFormat('es-ES', { weekday: 'short' });

  return Array.from({ length: 7 }, (_, i) => {
    const current = new Date(monday);
    current.setDate(monday.getDate() + i);

    const yyyy = current.getFullYear();
    const mm = String(current.getMonth() + 1).padStart(2, '0');
    const dd = String(current.getDate()).padStart(2, '0');
    const isoDate = `${yyyy}-${mm}-${dd}`;

    const dayTasks = tasks.filter((t) => t.isoDate === isoDate);
    const dayHoliday = festivos.find((f) => f.isoDate === isoDate);
    const firstTask = dayTasks[0];

    const rawWeekday = dayFormatter.format(current).replace('.', '');
    const dayLabel = rawWeekday.charAt(0).toUpperCase() + rawWeekday.slice(1);

    let dotColor = null;
    if (dayHoliday) {
      dotColor = '#9333ea'; // Morado para festivo oficial
    } else if (firstTask) {
      dotColor = PRIORITY_COLORS[firstTask.priority] || '#d99b4e';
    }

    return {
      isoDate,
      day: dayLabel,
      date: current.getDate(),
      isToday: current.toDateString() === today.toDateString(),
      hasEvent: dayTasks.length > 0 || Boolean(dayHoliday),
      dotColor,
      holidayTitle: dayHoliday ? dayHoliday.title : null,
    };
  });
}

export default function CalendarWidget({
  tasks = [],
  festivos = [],
  cargando = false,
  error = null,
  onReintentar,
  onOpenCalendar,
}) {
  const today = new Date();

  const rawMonthYear = new Intl.DateTimeFormat('es-ES', {
    month: 'long',
    year: 'numeric',
  }).format(today);
  const title = rawMonthYear.charAt(0).toUpperCase() + rawMonthYear.slice(1);

  const days = getCurrentWeekDays(tasks, festivos);

  return (
    <div className="calendar-card" onClick={onOpenCalendar}>
      <div className="calendar-card-header">
        <h2 className="calendar-title">{title}</h2>
        {cargando && <span className="holiday-loading">Cargando...</span>}
      </div>

      {error && (
        <div
          className="holiday-error"
          onClick={(e) => e.stopPropagation()}
        >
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
            {item.holidayTitle && (
              <span className="holiday-mini-tag">{item.holidayTitle}</span>
            )}
          </div>
        ))}
        <button type="button" className="settings-btn">
          <Icon name="arrow" />
        </button>
      </div>
    </div>
  );
}