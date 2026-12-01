
export default function DayPill({ dayLabel, dayNumber, isSelected, hasEvents, onClick }) {
  return (
    <button
      type="button"
      className={`day-pill ${isSelected ? 'is-selected' : ''}`}
      onClick={onClick}
    >
      <span className="day-pill-label">{dayLabel}</span>
      <span className="day-pill-number">{dayNumber}</span>
      {hasEvents && <span className="day-pill-dot" />}
    </button>
  );
}