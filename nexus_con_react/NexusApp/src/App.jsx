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
import ProgressPage from './pages/ProgressPage';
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

  // Estado y CRUD de tareas delegados a useTasks
  const {
    tasks,
    addTask,
    updateTask,
    cycleStatus,
    cyclePriority,
    getTaskById,
  } = useTasks();

  // Comunidad autónoma y año activo para la API de festivos
  const [region, setRegion] = useState('ES-CT');
  const [selectedYear, setSelectedYear] = useState(() => new Date().getFullYear());
  const { festivos, cargando, error, reintentar } = useFestivos(selectedYear, region);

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

  const now = new Date();
  const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  return (
    <main className="app-root">
      <Routes>
        {/* Pantalla principal */}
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

        {/* Crear nueva tarea */}
        <Route
          path="/create"
          element={
            <NewTaskPage
              onNavigate={handleNavigate}
              onAddTask={addTask}
            />
          }
        />

        {/* Editar tarea existente */}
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

        {/* Redirección automática al abrir el calendario */}
        <Route
          path="/calendar"
          element={<Navigate to={`/calendar/semanal/${todayIso}`} replace />}
        />

        {/* Calendario completo con festivos dinámicos por año y comunidad */}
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
              onChangeYear={setSelectedYear}
              onCycleStatus={cycleStatus}
              onCyclePriority={cyclePriority}
            />
          }
        />

        {/* Pantalla de progreso */}
        <Route path="/progress" 
          element={
     
            <ProgressPage
              tasks={tasks}
            />
          } 
        />

        {/* Ruta comodín 404 */}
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