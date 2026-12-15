// src/components/Header.jsx
import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import Icon from './Icon';
import ConfOverlay from './ConfigurationOverlay';
import { useTasksContext } from '../context/TasksContext';

export default function Header({ onOpenSettings, onToggleTheme }) {
  const [isConfOpen, setIsConfOpen] = useState(false);
  const [exportMessage, setExportMessage] = useState('');
  const navigate = useNavigate();

  const { pathname } = useLocation();
  const isSearchPage = pathname === '/search';

  // ---- DEPURACIÓN TEMPORAL (bórrala cuando funcione) ----
  console.log('[Header] se está dibujando este Header, ruta:', pathname);
  useEffect(() => {
    const logClick = (e) => console.log('[click] el elemento tocado es:', e.target);
    window.addEventListener('click', logClick, true);
    return () => window.removeEventListener('click', logClick, true);
  }, []);
  // -------------------------------------------------------

  // En /search el texto vive en la URL (?q=...), así la página filtra mientras escribes
  const [searchParams, setSearchParams] = useSearchParams();
  const query = isSearchPage ? searchParams.get('q') ?? '' : '';

  // Tocar cualquier parte de la barra (fuera de /search) lleva a la página de búsqueda
  const goToSearch = () => {
    console.log('[Header] toque en la barra, voy a /search'); // TEMPORAL: bórralo cuando funcione
    if (!isSearchPage) navigate('/search');
  };

  const handleChange = (e) => {
    const value = e.target.value;
    setSearchParams(value ? { q: value } : {}, { replace: true });
  };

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
        <form
          className="search-bar"
          role="search"
          style={{ position: 'relative' }}
          onSubmit={(e) => e.preventDefault()}
        >
          <input
            id="search"
            type="text"
            placeholder="Buscar..."
            value={query}
            onChange={handleChange}
            readOnly={!isSearchPage}
            autoFocus={isSearchPage}
          />
          <span className="search-icon" aria-hidden="true">
            <Icon name="lupa" />
          </span>

          {/* Fuera de /search: botón transparente que cubre TODA la barra y lleva a la búsqueda */}
          {!isSearchPage && (
            <button
              type="button"
              aria-label="Abrir búsqueda"
              onClick={goToSearch}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                zIndex: 5,
                background: 'transparent',
                border: 0,
                padding: 0,
                cursor: 'pointer',
              }}
            />
          )}
        </form>
        <button
          type="button"
          className="settings-btn"
          onClick={() => setIsConfOpen((prev) => !prev)}
        >
          <Icon name="dotsMain" />
        </button>
      </header>

      {exportMessage && (
        <div
          style={{
            position: 'fixed',
            top: '80px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 9999,
            backgroundColor: 'var(  --color-primario-claro)',
            color: '#78350f',
            border: '2px solid var(--color-primario-claro)',
            borderRadius: '999px',
            padding: '10px 18px',
            fontSize: '0.85rem',
            fontWeight: 700,
            boxShadow: '0 6px 16px rgba(0, 0, 0, 0.2)',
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