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