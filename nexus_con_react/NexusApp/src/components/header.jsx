// src/components/Header.jsx
import { useState } from 'react';
import Icon from './Icon';
import ConfOverlay from './ConfigurationOverlay';
import { useTasksContext } from '../context/TasksContext';

export default function Header({ onOpenSettings, onToggleTheme }) {
  const [isConfOpen, setIsConfOpen] = useState(false);
  const [exportMessage, setExportMessage] = useState('');
  const { exportTasksToJson } = useTasksContext();

  const handleExport = () => {
    exportTasksToJson();
    setIsConfOpen(false);
    setExportMessage('✅ Contenido descargado (tasksBackup.json)');
    setTimeout(() => {
      setExportMessage('');
    }, 3500);
  };

  return (
    <>
      <header className="header-container">
        <div><Icon name="LogoOGR" /></div>
        <div className="search-bar">
          <input id="search" type="text" placeholder="Buscar..." />
          <button type="button" className="search-icon">
            <Icon name="lupa" />
          </button>
        </div>
        <button
          type="button"
          className="settings-btn"
          onClick={() => setIsConfOpen((prev) => !prev)}
        >
          <Icon name="dotsMain" />
        </button>
      </header>

      {/* Mensaje flotante de confirmación tras descargar */}
      {exportMessage && (
        <div
          style={{
            position: 'fixed',
            top: '74px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 100,
            backgroundColor: '#fef3c7',
            color: '#78350f',
            border: '1.5px solid #d99b4e',
            borderRadius: '999px',
            padding: '8px 16px',
            fontSize: '0.82rem',
            fontWeight: 700,
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.12)',
            whiteSpace: 'nowrap',
          }}
        >
          {exportMessage}
        </div>
      )}

      <ConfOverlay
        isOpen={isConfOpen}
        onClose={() => setIsConfOpen(false)}
        onOpenSettings={onOpenSettings}
        onToggleTheme={onToggleTheme}
        onExportTasks={handleExport}
      />
    </>
  );
}