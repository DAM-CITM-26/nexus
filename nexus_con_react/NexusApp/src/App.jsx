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
import SearchPage from './pages/SearchPage';
import SettingsPage from './pages/SettingsPage';
import NoPageFound from './pages/NoPageFound';
import { TasksProvider, useTasksContext } from './context/TasksContext';
import { useFestivos } from './hooks/useFestivos';
import './App.css';
import './Estilos.css';

function EditTaskRouteWrapper({ onNavigate }) {
  const { id } = useParams();
  const { getTaskById } = useTasksContext();
  const { tarea, error } = getTaskById(id);

  return (
    <EditTaskPage
      task={tarea}
      error={error}
      onNavigate={onNavigate}
    />
  );
}

function AppContent() {
  const navigate = useNavigate();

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
      search: '/search',
      settings: '/settings',
    };
    if (routesMap[page]) navigate(routesMap[page]);
  };

  const handleStartEdit = (task) => {
    navigate(`/edit/${task.id}`);
  };

function NewTaskRouteWrapper({ onNavigate }) {
  const { addTask } = useTasksContext();
  return <NewTaskPage onNavigate={onNavigate} onAddTask={addTask} />;
}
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
              festivos={festivos}
              cargandoFestivos={cargando}
              errorFestivos={error}
              onReintentarFestivos={reintentar}
              onNavigate={handleNavigate}
              onEditTask={handleStartEdit}
            />
          }
        />

        {/* Crear nueva tarea */}
<Route
  path="/create"
  element={<NewTaskRouteWrapper onNavigate={handleNavigate} />}
/>

        {/* Editar tarea existente */}
        <Route
          path="/edit/:id"
          element={<EditTaskRouteWrapper onNavigate={handleNavigate} />}
        />

        {/* Redirección automática al abrir el calendario */}
        <Route
          path="/calendar"
          element={<Navigate to={`/calendar/semanal/${todayIso}`} replace />}
        />

        {/* Calendario completo */}
        <Route
          path="/calendar/:view/:date"
          element={
            <CalendarPage
              festivos={festivos}
              cargandoFestivos={cargando}
              errorFestivos={error}
              onReintentarFestivos={reintentar}
              region={region}
              onChangeRegion={setRegion}
              onChangeYear={setSelectedYear}
            />
          }
        />

        {/* Pantalla de progreso */}
        <Route 
          path="/progress" 
          element={ <ProgressPage/>
          } 
        />
        {/* Pantalla de search */}
        <Route 
          path="/search" 
          element={ <SearchPage/>
          } 
        />
        {/* Pantalla de configuración */}
        <Route path="/settings" element={<SettingsPage />} />

        {/* Ruta comodín 404 */}
        <Route
          path="*"
          element={<NoPageFound onNavigate={handleNavigate} />}
        />
      </Routes>
    </main>
  );
}

export default function App() {
  return (
    <HashRouter>
      <TasksProvider>
        <AppContent />
      </TasksProvider>
    </HashRouter>
  );
}