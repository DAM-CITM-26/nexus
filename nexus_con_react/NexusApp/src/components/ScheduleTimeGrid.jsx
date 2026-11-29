import EventBlock from './atoms/EventBlock.jsx';

const HOUR_HEIGHT = 48; // 48px por cada hora

function parseHourDecimal(timeStr = '12:00 PM') {
  const match = timeStr.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return 12;
  let h = Number(match[1]);
  const m = Number(match[2]);
  const period = match[3].toUpperCase();
  if (period === 'PM' && h !== 12) h += 12;
  if (period === 'AM' && h === 12) h = 0;
  return h + m / 60;
}

export default function ScheduleTimeGrid({
  hours,
  columns, // Array de días (7 en semanal, 1 en diario)
  selectedIsoDate,
  tasks,
  onSelectTask,
  onCycleStatus,
}) {
  const startHourOffset = hours[0]?.value ?? 0;

  return (
    <div className="schedule-scroll-area">
      {/* Fondo de líneas horarias */}
      <div className="hours-background">
        {hours.map((h) => (
          <div key={h.value} className="hour-row" style={{ height: `${HOUR_HEIGHT}px` }}>
            <span className="hour-label-left">{h.value}</span>
            <div className="hour-line" />
            <span className="hour-label-right">{h.value}</span>
          </div>
        ))}
      </div>

      {/* Columnas de eventos */}
      <div className="days-columns-overlay">
        {columns.map((colDay) => {
          const colTasks = tasks.filter(
            (t) => t.isoDate === colDay.isoDate || String(t.date?.day) === colDay.dayNumber
          );

          return (
            <div key={colDay.isoDate} className="day-events-column">
              {colTasks.map((task) => {
                const startDecimal = parseHourDecimal(task.deadline);
                const topPx = Math.max(0, (startDecimal - startHourOffset) * HOUR_HEIGHT);
                const heightPx = (task.durationHours || 2) * HOUR_HEIGHT;

                return (
                  <EventBlock
                    key={task.id}
                    task={task}
                    topPx={topPx}
                    heightPx={heightPx}
                    isHighlighted={colDay.isoDate === selectedIsoDate}
                    onSelect={onSelectTask}
                    onCycleStatus={onCycleStatus}
                  />
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}