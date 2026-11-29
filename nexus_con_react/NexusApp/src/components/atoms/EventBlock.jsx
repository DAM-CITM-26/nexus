import StatusBadge from '../StatusBadge';

export default function EventBlock({
  task,
  topPx,
  heightPx,
  isHighlighted,
  onSelect,
  onCycleStatus,
}) {
  return (
    <div
      className={`calendar-event-block ${isHighlighted ? 'is-highlighted' : ''}`}
      style={{ top: `${topPx}px`, height: `${heightPx}px` }}
      onClick={() => onSelect(task.id)}
    >
      <span className="event-block-title">{task.title}</span>
      <StatusBadge
        status={task.status}
        onChangeStatus={() => onCycleStatus(task.id)}
      />
    </div>
  );
}