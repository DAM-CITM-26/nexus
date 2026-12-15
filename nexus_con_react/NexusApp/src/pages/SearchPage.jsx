// src/pages/SearchPage.jsx
//
// Todas las tareas ordenadas por fecha, con filtros por estatus.
// Si llega ?q=texto en la URL, también filtra por título / descripción / ubicación.
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import './SearchPage.css';
import Header from '../components/Header';
import BottomNav from '../components/BottomNav';
import TaskOverlay from '../components/TaskOverlay';
import SearchTaskCard from '../components/SearchTaskCard';
import { useTasksContext } from '../context/TasksContext';
import { useCalendar } from '../hooks/useCalendar';
import { getStatusKey, getTaskSortKey } from '../utils/progressData';

const STATUS_FILTERS = [
  { id: 'pendientes', label: 'Pendiente' },
  { id: 'proceso', label: 'En proceso' },
  { id: 'hechas', label: 'Hecha' },
];

// Para comparar textos sin mayúsculas ni tildes
const fold = (v) =>
  String(v ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export default function SearchPage() {
  const { tasks, cycleStatus, cyclePriority } = useTasksContext();
  const { goToTab, activeTask, setActiveTaskId, goToEditTask } = useCalendar({
    tasks,
    festivos: [],
  });

  const [params] = useSearchParams();
  const query = (params.get('q') || '').trim();

  const [activeStatuses, setActiveStatuses] = useState([]); // [] = sin filtros
  const [order, setOrder] = useState('asc'); // 'asc' = la más próxima primero

  const toggleStatus = (id) =>
    setActiveStatuses((list) =>
      list.includes(id) ? list.filter((s) => s !== id) : [...list, id]
    );
  const clearFilters = () => setActiveStatuses([]);

  // Tareas filtradas y ordenadas por fecha (y hora)
  const visibleTasks = useMemo(() => {
    const q = fold(query);
    const list = tasks.filter((t) => {
      const matchesText =
        !q || fold([t.title, t.description, t.location].join(' ')).includes(q);
      const matchesStatus =
        activeStatuses.length === 0 || activeStatuses.includes(getStatusKey(t));
      return matchesText && matchesStatus;
    });
    list.sort((a, b) => getTaskSortKey(a).localeCompare(getTaskSortKey(b)));
    return order === 'asc' ? list : list.reverse();
  }, [tasks, query, activeStatuses, order]);

  const hasFilters = activeStatuses.length > 0;
  const summary = hasFilters
    ? STATUS_FILTERS.filter((f) => activeStatuses.includes(f.id))
        .map((f) => f.label)
        .join(', ')
    : 'Sin filtros';

  return (
    <div className="search-page">
      <Header />

      <main className="search-content">
        {/* Fila superior: orden por fecha + resumen de filtros activos */}
        <div className="search-toolbar">
          <button
            type="button"
            className="search-sort"
            onClick={() => setOrder((o) => (o === 'asc' ? 'desc' : 'asc'))}
            aria-label={
              order === 'asc'
                ? 'Ordenadas de la más próxima a la más lejana'
                : 'Ordenadas de la más lejana a la más próxima'
            }
          >
            <svg
              viewBox="0 0 40 28"
              width="40"
              height="28"
              aria-hidden="true"
              style={{ transform: order === 'asc' ? 'none' : 'scaleY(-1)' }}
            >
              <path d="M14 4h12M8 14h24M2 24h36" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </button>

          <button
            type="button"
            className="chip chip--neutral"
            onClick={clearFilters}
            disabled={!hasFilters}
            title={hasFilters ? 'Quitar filtros' : undefined}
          >
            {summary}
          </button>
        </div>

        <hr className="search-divider" />

        {/* Chips de filtro por estatus (se desplazan en horizontal) */}
        <div className="search-chips" role="group" aria-label="Filtrar por estatus">
          <button
            type="button"
            className={`chip chip--neutral ${!hasFilters ? 'is-active' : ''}`}
            onClick={clearFilters}
            aria-pressed={!hasFilters}
          >
            Sin filtros
          </button>
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              className={`chip chip--${f.id} ${activeStatuses.includes(f.id) ? 'is-active' : ''}`}
              onClick={() => toggleStatus(f.id)}
              aria-pressed={activeStatuses.includes(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>

        {query && <p className="search-query">Resultados para “{query}”</p>}

        <ul className="search-list">
          {visibleTasks.map((t) => (
            <SearchTaskCard key={t.id} task={t} onSelect={setActiveTaskId} />
          ))}
        </ul>

        {visibleTasks.length === 0 && (
          <p className="search-empty">No hay tareas que coincidan.</p>
        )}
      </main>

      {/* Detalle de la tarea, igual que en el calendario */}
      {activeTask && (
        <TaskOverlay
          task={activeTask}
          onClose={() => setActiveTaskId(null)}
          onEdit={goToEditTask}
          onChangeStatus={cycleStatus}
          onChangePriority={cyclePriority}
        />
      )}

      <BottomNav activeTab="search" onNavigate={goToTab} />
    </div>
  );
}
