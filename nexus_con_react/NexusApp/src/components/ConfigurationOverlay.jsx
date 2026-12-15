// src/components/ConfigurationOverlay.jsx
import Icon from './Icon';

export default function ConfOverlay({
  isOpen,
  onClose,
  onOpenSettings,
  onToggleTheme,
  onExportTasks,
}) {
  if (!isOpen) return null;

  return (
    <div className="overlay-conf">
      <button type="button" className="overlay-row-conf" onClick={onClose}>
        <Icon name="close" size={20} />
      </button>

      <div className="overlay-row-conf" onClick={onOpenSettings}>
        <Icon name="Settings" size={20} />
        <p>Configuración</p>
      </div>

      <div className="overlay-row-conf" onClick={onToggleTheme}>
        <Icon name="eye" size={20} />
        <p>Tema Pantalla</p>
      </div>

      <div
        className="overlay-row-conf"
        onClick={onExportTasks}
        style={{ cursor: 'pointer' }}
      >
        <Icon name="edit" size={20} />
        <p>Exportar tareas (JSON)</p>
      </div>
    </div>
  );
}