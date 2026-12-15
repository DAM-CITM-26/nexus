// src/components/ScheduleTimeGrid.jsx
import EventBlock from './atoms/EventBlock.jsx';

export default function ScheduleTimeGrid({
  hours = [],
  hourHeight = 48,
  columns = [],
  selectedIsoDate,
  onSelectTask,
  onCycleStatus,
}) {
  return (
    <div className="schedule-scroll-area">
      <div className="hours-background">
        {hours.map((h) => (
          <div
            key={h.value}
            className="hour-row"
            style={{ height: `${hourHeight}px` }}
          >
            <span className="hour-label-left">{h.value}</span>
            <div className="hour-line" />
            <span className="hour-label-right">{h.value}</span>
          </div>
        ))}
      </div>

      <div className="days-columns-overlay">
        {columns.map((colDay) => (
          <div
            key={colDay.isoDate}
            title={colDay.holiday ? `Festivo: ${colDay.holiday.title}` : ''}
            className={`day-events-column ${colDay.holiday ? 'is-holiday-column' : ''}`}
          >
            {colDay.holiday && columns.length === 1 && (
              <div className="grid-holiday-pill">
                🎉 {colDay.holiday.title}
              </div>
            )}

            {colDay.tasks.map((task) => (
              <EventBlock
                key={task.id}
                task={task}
                topPx={task.topPx}
                heightPx={task.heightPx}
                isHighlighted={colDay.isoDate === selectedIsoDate}
                onSelect={onSelectTask}
                onCycleStatus={onCycleStatus}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}