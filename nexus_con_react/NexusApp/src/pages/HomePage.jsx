// src/pages/HomePage.jsx
import { useState } from 'react';
import Header from '../components/Header';
import CalendarWidget from '../components/CalendarWidget';
import TaskCard from '../components/TaskCard';
import TaskOverlay from '../components/TaskOverlay';
import BottomNav from '../components/BottomNav';
import { useTodayTasks } from '../hooks/useTasks';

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
  const activeTask = tasks.find((t) => t.id === activeTaskId) || null;
  const { formattedToday, todayTasks } = useTodayTasks(tasks);

  const handleOpenEditor = (task) => {
    setActiveTaskId(null);
    onEditTask(task);
  };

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
          <h2 className="section-title">Para hoy: {formattedToday}</h2>
          <hr className="divider" />
          <div className="task-list-scroll">
            {todayTasks.map((task) => (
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