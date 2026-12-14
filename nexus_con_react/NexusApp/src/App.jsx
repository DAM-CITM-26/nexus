// src/App.jsx
import { useState, useEffect } from 'react';
import {
  HashRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
  useParams,
} from 'react-router-dom';
import HomePage from './pages/HomePage';
import NewTaskPage from './pages/NewTaskPage';
import EditTaskPage from './pages/EditTaskPage';
import CalendarPage from './pages/CalendarPage';
import NoEncontrada from './pages/noPageFound'; // <-- 1. IMPORTAR PÁGINA 404
import { pedirTarea } from './utils/tasksAPI';// <-- 1. IMPORTAR pedirTarea
import './App.css';
import './Estilos.css';
import { useFestivos } from './hooks/useFestivos';

const INITIAL_TASKS = [
  {
    id: '1',
    title: 'Reunión de Diseño',
    status: 'pendiente',
    priority: 'importante',
    deadline: '8:00 PM',
    eventTime: '13 Noviembre 2026 · 8:00 PM',
    date: { day: '13', month: 'Noviembre', year: '2026' },
    isoDate: '2026-11-13',
    description: 'Revisión de avances del diseño de la interfaz.',
    location: 'Oficina Central',
    hasNotification: true,
    reminderConfig: { reminderTime: '30 minutos antes', repeat: 'Una sola vez' },
  },
];

// Wrapper que consulta la tarea por ID y pasa el error si no existe
function EditTaskRouteWrapper({ tasks, onNavigate, onUpdateTask }) {
  const { id } = useParams();
  const { tarea, error } = pedirTarea(tasks, id);

  return (
    <EditTaskPage
      task={tarea}
      error={error}
      onNavigate={onNavigate}
      onUpdateTask={onUpdateTask}
    />
  );
}

// Contenido principal con acceso a useNavigate()
function AppContent() {
  const navigate = useNavigate();

  const [region, setRegion] = useState('ES-CT');
  const currentYear = new Date().getFullYear();
  const { festivos, cargando, error, reintentar } = useFestivos(currentYear, region);

  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('nexus_tasks');
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  });

  useEffect(() => {
    localStorage.setItem('nexus_tasks', JSON.stringify(tasks));
  }, [tasks]);

  // Adaptador para mantener compatible tu prop onNavigate('home' | 'create' | 'calendar' | 'progress')
  const handleNavigate = (page) => {
    if (page === 'home') navigate('/');
    else if (page === 'create') navigate('/create');
    else if (page === 'calendar') navigate('/calendar');
    else if (page === 'progress') navigate('/progress');
  };

  // Crear nueva tarea
  const handleAddTask = (newTask) => {
    setTasks((prev) => [newTask, ...prev]);
  };

  // Abrir pantalla de edición con una tarea específica
  const handleStartEdit = (task) => {
    navigate(`/edit/${task.id}`);
  };

  // Guardar los cambios editados de una tarea existente
  const handleUpdateTask = (updatedTask) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === updatedTask.id ? updatedTask : t))
    );
  };

  // Alternar estado rápidamente al pulsar StatusBadge
  const handleCycleStatus = (taskId) => {
    const order = ['pendiente', 'en_proceso', 'hecho'];
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        const next = order[(order.indexOf(t.status) + 1) % order.length];
        return { ...t, status: next };
      })
    );
  };

  // Alternar prioridad rápidamente al pulsar PriorityBadge
  const handleCyclePriority = (taskId) => {
    const order = ['importante', 'no_urgente', 'descartable'];
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        const next = order[(order.indexOf(t.priority) + 1) % order.length];
        return { ...t, priority: next };
      })
    );
  };

  const todayIso = new Date().toISOString().split('T')[0];

  return (
    <main className="app-root">
      <Routes>
        {/* gestion API tiempo */}
        <Route
          path="/"
          element={
            <HomePage
              tasks={tasks}
              festivos={festivos}
              cargandoFestivos={cargando}
              errorFestivos={error}
              onReintentarFestivos={reintentar}
              onNavigate={handleNavigate}
              onEditTask={handleStartEdit}
              onCycleStatus={handleCycleStatus}
              onCyclePriority={handleCyclePriority}
            />
          }
        />
        {/* Pantalla principal */}
        <Route
          path="/"
          element={
            <HomePage
              tasks={tasks}
              onNavigate={handleNavigate}
              onEditTask={handleStartEdit}
              onCycleStatus={handleCycleStatus}
              onCyclePriority={handleCyclePriority}
            />
          }
        />

        {/* Crear nueva tarea */}
        <Route
          path="/create"
          element={
            <NewTaskPage
              onNavigate={handleNavigate}
              onAddTask={handleAddTask}
            />
          }
        />

        {/* Editar tarea existente */}
        <Route
          path="/edit/:id"
          element={
            <EditTaskRouteWrapper
              tasks={tasks}
              onNavigate={handleNavigate}
              onUpdateTask={handleUpdateTask}
            />
          }
        />

        {/* Redirección automática al abrir el calendario desde HomePage */}
        <Route
          path="/calendar"
          element={<Navigate to={`/calendar/semanal/${todayIso}`} replace />}
        />

        {/* Calendario completo con vista (mensual/semanal/diario) y fecha */}
        <Route
          path="/calendar/:view/:date"
          element={
            <CalendarPage
              tasks={tasks}
              onCycleStatus={handleCycleStatus}
              onCyclePriority={handleCyclePriority}
            />
          }
        />

        {/* Pantalla de progreso */}
        <Route path="/progress" element={<div>Pantalla de Progreso</div>} />

        {/* <-- 2. RUTA COMODÍN 404 (siempre la última dentro de <Routes>) --> */}
        <Route
          path="*"
          element={<NoEncontrada onNavigate={handleNavigate} />}
        />
      </Routes>
    </main>
  );
}

export default function App() {
  return (
    /* <-- 3. CAMBIADO A HashRouter EN LUGAR DE BrowserRouter --> */
    <HashRouter>
      <AppContent />
    </HashRouter>
  );
}