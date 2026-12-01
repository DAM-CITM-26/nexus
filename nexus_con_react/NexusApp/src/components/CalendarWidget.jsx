import Icon from './Icon';

const PRIORITY_COLORS = {
  importante: '#ef4444',
  no_urgente: '#00bcd4',
  descartable: '#4caf50',
};

// Genera los 7 días (Lun a Dom) de la semana actual usando la API nativa Intl
function getCurrentWeekDays(tasks = []) {
  const today = new Date();
  const dayOfWeek = today.getDay(); // 0 (Dom) - 6 (Sáb)
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

  const monday = new Date(today);
  monday.setDate(today.getDate() + diffToMonday);

  const dayFormatter = new Intl.DateTimeFormat('es-ES', { weekday: 'short' });

  return Array.from({ length: 7 }, (_, i) => {
    const current = new Date(monday);
    current.setDate(monday.getDate() + i);

    // Formato YYYY-MM-DD local para comparar con task.isoDate
    const yyyy = current.getFullYear();
    const mm = String(current.getMonth() + 1).padStart(2, '0');
    const dd = String(current.getDate()).padStart(2, '0');
    const isoDate = `${yyyy}-${mm}-${dd}`;

    // Comprobar si hay tareas ese día
    const dayTasks = tasks.filter((t) => t.isoDate === isoDate);
    const firstTask = dayTasks[0];

    // Capitalizar día corto ("lun." -> "Lun")
    const rawWeekday = dayFormatter.format(current).replace('.', '');
    const dayLabel = rawWeekday.charAt(0).toUpperCase() + rawWeekday.slice(1);

    return {
      isoDate,
      day: dayLabel,
      date: current.getDate(),
      isToday: current.toDateString() === today.toDateString(),
      hasEvent: dayTasks.length > 0,
      dotColor: firstTask
        ? PRIORITY_COLORS[firstTask.priority] || '#d99b4e'
        : null,
    };
  });
}

export default function CalendarWidget({ tasks = [], onOpenCalendar }) {
  const today = new Date();

  // Mes y año dinámicos ("diciembre 2026" -> "Diciembre 2026")
  const rawMonthYear = new Intl.DateTimeFormat('es-ES', {
    month: 'long',
    year: 'numeric',
  }).format(today);
  const title = rawMonthYear.charAt(0).toUpperCase() + rawMonthYear.slice(1);

  const days = getCurrentWeekDays(tasks);

  return (
    <div className="calendar-card" onClick={onOpenCalendar}>
      <h2 className="calendar-title">{title}</h2>
      <div className="days-row">
        {days.map((item) => (
          <div
            key={item.isoDate}
            className={`day-column ${item.isToday ? 'is-today' : ''}`}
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
        <button type="button" className="settings-btn">
          <Icon name="arrow" />
        </button>
      </div>
    </div>
  );
}