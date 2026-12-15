// src/context/TasksContext.jsx
import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { pedirTarea } from '../utils/tasksAPI';
import initialBackupTasks from '../data/tasksBackup.json';

const STORAGE_KEY = 'nexus_tasks'; // Mantiene exactamente la misma clave que ya usas

// 1. Creación del Contexto
const TasksContext = createContext(null);

// 2. Creación del Provider con persistencia en localStorage + respaldo desde src/data/tasksBackup.json
export function TasksProvider({ children }) {
  const [tasks, setTasks] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (error) {
      console.error('Error leyendo localStorage:', error);
    }
    // Si localStorage está vacío (ej. al abrir la build por primera vez en el móvil),
    // carga automáticamente el JSON ubicado en src/data/tasksBackup.json
    return Array.isArray(initialBackupTasks) ? initialBackupTasks : [];
  });

  // Sincronización automática con localStorage en cada cambio
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
      console.error('Error guardando en localStorage:', error);
    }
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

  // Función para descargar el archivo tasksBackup.json listo para colocar en src/data/
  const exportTasksToJson = useCallback(() => {
    const jsonString = JSON.stringify(tasks, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = 'tasksBackup.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [tasks]);

  const value = useMemo(
    () => ({
      tasks,
      addTask,
      updateTask,
      cycleStatus,
      cyclePriority,
      getTaskById,
      exportTasksToJson,
    }),
    [tasks, addTask, updateTask, cycleStatus, cyclePriority, getTaskById, exportTasksToJson]
  );

  return (
    <TasksContext.Provider value={value}>
      {children}
    </TasksContext.Provider>
  );
}

// 3. Hook personalizado para consumir el contexto
export function useTasksContext() {
  const context = useContext(TasksContext);
  if (!context) {
    throw new Error('useTasksContext debe utilizarse dentro de un <TasksProvider>');
  }
  return context;
}