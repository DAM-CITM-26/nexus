// src/App.jsx
import { useState } from 'react';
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
import NoEncontrada from './pages/noPageFound';
import { useTasks } from './hooks/useTasks';
import { useFestivos } from './hooks/useFestivos';
import './App.css';
import './Estilos.css';

function EditTaskRouteWrapper({ getTaskById, onNavigate, onUpdateTask }) {
  const { id } = useParams();
  const { tarea, error } = getTaskById(id);

  return (
    <EditTaskPage
      task={tarea}
      error={error}
      onNavigate={onNavigate}
      onUpdateTask={onUpdateTask}
    />
  );
}

function AppContent() {
  const navigate = useNavigate();

  // Estado y lógica de negocio delegados a Custom Hooks
  const {
    tasks,
    addTask,
    updateTask,
    cycleStatus,
    cyclePriority,
    getTaskById,
  } = useTasks();

  const [region, setRegion] = useState('ES-CT');
  const currentYear = new Date().getFullYear();
  const { festivos, cargando, error, reintentar } = useFestivos(currentYear, region);

  // Navegación
  const handleNavigate = (page) => {
    const routesMap = {
      home: '/',
      create: '/create',
      calendar: '/calendar',
      progress: '/progress',
    };
    if (routesMap[page]) navigate(routesMap[page]);
  };

  const handleStartEdit = (task) => {
    navigate(`/edit/${task.id}`);
  };

  // Fecha local de hoy en formato "YYYY-MM-DD"
  const now = new Date();
  const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  return (
    <main className="app-root">
      <Routes>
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
              onCycleStatus={cycleStatus}
              onCyclePriority={cyclePriority}
            />
          }
        />

        <Route
          path="/create"
          element={
            <NewTaskPage
              onNavigate={handleNavigate}
              onAddTask={addTask}
            />
          }
        />

        <Route
          path="/edit/:id"
          element={
            <EditTaskRouteWrapper
              getTaskById={getTaskById}
              onNavigate={handleNavigate}
              onUpdateTask={updateTask}
            />
          }
        />

        <Route
          path="/calendar"
          element={<Navigate to={`/calendar/semanal/${todayIso}`} replace />}
        />

        <Route
          path="/calendar/:view/:date"
          element={
            <CalendarPage
              tasks={tasks}
              festivos={festivos}
              cargandoFestivos={cargando}
              errorFestivos={error}
              onReintentarFestivos={reintentar}
              region={region}
              onChangeRegion={setRegion}
              onCycleStatus={cycleStatus}
              onCyclePriority={cyclePriority}
            />
          }
        />

        <Route path="/progress" element={<div>Pantalla de Progreso</div>} />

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
    <HashRouter>
      <AppContent />
    </HashRouter>
  );
}