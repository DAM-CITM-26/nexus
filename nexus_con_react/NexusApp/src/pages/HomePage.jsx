// src/pages/HomePage.jsx
import { useState } from 'react';
import Header from '../components/header';
import CalendarWidget from '../components/CalendarWidget';
import TaskCard from '../components/TaskCard';
import TaskOverlay from '../components/TaskOverlay';
import BottomNav from '../components/BottomNav';
//import './HomePage.css';

export default function HomePage({
  tasks = [],
  festivos = [],
  cargandoFestivos = false,
  errorFestivos = null,
  onReintentarFestivos,
  onNavigate,
  onEditTask,
  onCycleStatus,
  onCyclePriority,
}) {
  const [activeTaskId, setActiveTaskId] = useState(null);

  // Obtiene siempre la versión más reciente de la tarea seleccionada
  const activeTask = tasks.find((t) => t.id === activeTaskId) || null;

  const handleOpenEditor = (task) => {
    setActiveTaskId(null); // Cierra el overlay
    onEditTask(task);      // Abre EditTaskPage con esa tarea
  };

  const CurrentDate = () => { //retorna la fecha actual [dia/mes/año]
    //const date = new Date();
    //return date.toLocaleDateString();
    const date = CurrentDay() + " " + CurrentMonth() + " " + new Date().getFullYear();
    return date;
  };

  const CurrentDay = () => {  //solo el dia y en string
    const dayOfMonth = new Date().getDate(); // Returns 1-31   
    return dayOfMonth.toString();
  };

  const CurrentMonth = () => { //nombre del mes en español
    const currentMonthName = new Intl.DateTimeFormat('es-ES', { month: 'long' }).format(new Date());       
    return currentMonthName;
  };

const deadlineToMinutes = (deadline = '12:00 PM') => {
    if (typeof deadline !== 'string' || !deadline.includes(' ')) return 0;
    const [time, period] = deadline.split(' ');
    let [hours, minutes] = time.split(':').map(Number);
    if (period.toLowerCase() === 'pm' && hours !== 12) {
      hours += 12;
    } else if (period.toLowerCase() === 'am' && hours === 12) {
      hours = 0;
    }
    return hours * 60 + (minutes || 0); // Devuelve minutos reales (número) para ordenar bien
  };

  // Fecha local de hoy en formato exacto "YYYY-MM-DD"
  const now = new Date();
  const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  
  return (
    <div className="home-page-container">
      <Header />

      <main className="home-content">
        <CalendarWidget
          tasks={tasks}
          festivos={festivos}
          cargando={cargandoFestivos}
          error={errorFestivos}
          onReintentar={onReintentarFestivos}
          onOpenCalendar={() => onNavigate('calendar')}
        />

        <section className="due-today-section">
          <h2 className="section-title">Para hoy: {CurrentDate()}</h2>
          <hr className="divider" />
          <div className="task-list-scroll">
            {tasks
              .filter((task) => {
                // 1. Prioriza comparar por isoDate ("2026-12-14")
                if (task.isoDate) return task.isoDate === todayIso;
                // 2. Respaldo seguro con ?. por si hay tareas antiguas sin task.date
                return (
                  task.date?.day === CurrentDay() &&
                  task.date?.month?.toLowerCase() === CurrentMonth().toLowerCase() &&
                  task.date?.year === String(now.getFullYear())
                );
              })
              .sort((a, b) => deadlineToMinutes(a.deadline) - deadlineToMinutes(b.deadline))
              .map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onClickTask={(t) => setActiveTaskId(t.id)}
                  onChangeStatus={onCycleStatus}
                  onChangePriority={onCyclePriority}
                />
              ))}
          </div>
        </section>
      </main>

      {activeTask && (
        <TaskOverlay
          task={activeTask}
          onClose={() => setActiveTaskId(null)}
          onEdit={handleOpenEditor}
          onChangeStatus={onCycleStatus}
          onChangePriority={onCyclePriority}
        />
      )}

      <BottomNav activeTab="home" onNavigate={onNavigate} />
    </div>
  );
}