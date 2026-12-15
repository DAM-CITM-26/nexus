export default function ProgressViewTabs({ currentView, onSelectView }) {
  const tabs = [
    { id: 'anual', label: 'Anual' },
    { id: 'mensual', label: 'Mensual' },
    { id: 'semanal', label: 'Semanal' },
    { id: 'diario', label: 'Diario' },
  ];

  return (
    <nav className="calendar-view-tabs">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          className={`view-tab-btn ${currentView === tab.id ? 'active' : ''}`}
          onClick={() => onSelectView(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </nav>
  );
}