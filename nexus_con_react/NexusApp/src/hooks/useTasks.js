// src/hooks/useTasks.js
import { useState, useEffect, useCallback } from 'react';
import { pedirTarea } from '../utils/tasksAPI';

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

export function useTasks() {
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('nexus_tasks');
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  });

  useEffect(() => {
    localStorage.setItem('nexus_tasks', JSON.stringify(tasks));
  }, [tasks]);

  const addTask = useCallback((newTask) => {
    setTasks((prev) => [newTask, ...prev]);
  }, []);

  const updateTask = useCallback((updatedTask) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === updatedTask.id ? updatedTask : t))
    );
  }, []);

  const cycleStatus = useCallback((taskId) => {
    const order = ['pendiente', 'en_proceso', 'hecho'];
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        const next = order[(order.indexOf(t.status) + 1) % order.length];
        return { ...t, status: next };
      })
    );
  }, []);

  const cyclePriority = useCallback((taskId) => {
    const order = ['importante', 'no_urgente', 'descartable'];
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        const next = order[(order.indexOf(t.priority) + 1) % order.length];
        return { ...t, priority: next };
      })
    );
  }, []);

  const getTaskById = useCallback(
    (id) => pedirTarea(tasks, id),
    [tasks]
  );

  return {
    tasks,
    addTask,
    updateTask,
    cycleStatus,
    cyclePriority,
    getTaskById,
  };
}

// Calculos de fechas para HomePage
import { useMemo } from 'react'; // (asegúrate de incluir useMemo en los imports de arriba)

function deadlineToMinutes(deadline = '12:00 PM') {
  if (typeof deadline !== 'string' || !deadline.includes(' ')) return 0;
  const [time, period] = deadline.split(' ');
  let [hours, minutes] = time.split(':').map(Number);
  if (period.toLowerCase() === 'pm' && hours !== 12) hours += 12;
  else if (period.toLowerCase() === 'am' && hours === 12) hours = 0;
  return hours * 60 + (minutes || 0);
}

export function useTodayTasks(tasks = []) {
  return useMemo(() => {
    const now = new Date();
    const dayStr = String(now.getDate());
    const monthName = new Intl.DateTimeFormat('es-ES', { month: 'long' }).format(now);
    const yearStr = String(now.getFullYear());
    const formattedToday = `${dayStr} ${monthName} ${yearStr}`;

    const todayIso = `${yearStr}-${String(now.getMonth() + 1).padStart(2, '0')}-${dayStr.padStart(2, '0')}`;

    const todayTasks = tasks
      .filter((task) => {
        if (task.isoDate) return task.isoDate === todayIso;
        return (
          task.date?.day === dayStr &&
          task.date?.month?.toLowerCase() === monthName.toLowerCase() &&
          task.date?.year === yearStr
        );
      })
      .sort((a, b) => deadlineToMinutes(a.deadline) - deadlineToMinutes(b.deadline));

    return { formattedToday, todayTasks };
  }, [tasks]);
}