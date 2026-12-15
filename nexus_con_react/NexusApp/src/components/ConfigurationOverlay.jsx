// src/components/ConfigurationOverlay.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from './Icon';
import { useTasksContext } from '../context/TasksContext';

export default function ConfOverlay({
  isOpen,
  onClose,
  onOpenSettings,
  onToggleTheme,
}) {
  const [exportMessage, setExportMessage] = useState('');
  const { exportTasksToJson } = useTasksContext();
  const navigate = useNavigate();

  // Cierra el menú y va a la página de configuración
  const handleOpenSettings = () => {
    onOpenSettings?.(); // por si el padre quiere hacer algo más
    onClose?.();
    navigate('/settings'); // debe coincidir con el path de la ruta en App.jsx
  };

  const handleExportClick = (e) => {
    e.stopPropagation();
    exportTasksToJson();
    setExportMessage('✅ Contenido descargado (tasksBackup.json)');
    setTimeout(() => {
      setExportMessage('');
      onClose?.();
    }, 2500);
  };

  return (
    <>
      {isOpen && (
        <div className="overlay-conf">
          <button type="button" className="overlay-row-conf" onClick={onClose}>
            <Icon name="close" size={20} />
          </button>

          <button type="button" className="overlay-row-conf" onClick={handleOpenSettings}>
            <Icon name="Settings" size={20} />
            <span>Configuración</span>
          </button>

          <button type="button" className="overlay-row-conf" onClick={onToggleTheme}>
            <Icon name="eye" size={20} />
            <span>Tema Pantalla</span>
          </button>

          <button
            type="button"
            className="overlay-row-conf"
            onClick={handleExportClick}
          >
            <Icon name="edit" size={20} />
            <span>Exportar tareas (JSON)</span>
          </button>
        </div>
      )}

      {exportMessage && (
        <div
          style={{
            position: 'fixed',
            top: '80px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 99999,
            backgroundColor: '#fef3c7',
            color: '#78350f',
            border: '2px solid #d99b4e',
            borderRadius: '999px',
            padding: '10px 18px',
            fontSize: '0.85rem',
            fontWeight: 700,
            boxShadow: '0 6px 16px rgba(0, 0, 0, 0.25)',
            whiteSpace: 'nowrap',
          }}
        >
          {exportMessage}
        </div>
      )}
    </>
  );
}