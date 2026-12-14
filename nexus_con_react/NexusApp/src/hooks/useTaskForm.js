// src/hooks/useTaskForm.js
import { useState, useCallback } from 'react';

export const MONTHS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];
export const DAYS = Array.from({ length: 31 }, (_, i) => String(i + 1));
export const YEARS = ['2024', '2025', '2026', '2027', '2028', '2029', '2030'];
export const HOURS = Array.from({ length: 12 }, (_, i) => String(i + 1));
export const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'));
export const PERIODS = ['AM', 'PM'];

function buildIsoDate(year, monthName, day) {
  const monthIndex = MONTHS.indexOf(monthName) + 1;
  const mm = String(monthIndex > 0 ? monthIndex : 1).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

function parseDeadline(timeStr = '11:30 AM') {
  if (typeof timeStr !== 'string') return { hour: '11', minute: '30', period: 'AM' };
  const match = timeStr.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return { hour: '11', minute: '30', period: 'AM' };
  return {
    hour: String(Number(match[1])),
    minute: match[2],
    period: match[3].toUpperCase(),
  };
}

export function useTaskForm({ initialTask = null, onSubmitTask, onNavigate }) {
  const today = new Date();
  const parsedTime = initialTask
    ? parseDeadline(initialTask.deadline)
    : { hour: '11', minute: '30', period: 'AM' };

  const initialDate = initialTask?.date || {
    month: MONTHS[today.getMonth()],
    day: String(today.getDate()),
    year: String(today.getFullYear()),
  };

  // Campos de texto
  const [title, setTitle] = useState(initialTask?.title || '');
  const [description, setDescription] = useState(
    initialTask?.description === 'Sin descripción' ? '' : initialTask?.description || ''
  );
  const [location, setLocation] = useState(
    initialTask?.location === 'Sin ubicación' ? '' : initialTask?.location || ''
  );

  // Badges
  const [status, setStatus] = useState(initialTask?.status || 'pendiente');
  const [priority, setPriority] = useState(initialTask?.priority || 'importante');

  // Recordatorio
  const [hasNotification, setHasNotification] = useState(Boolean(initialTask?.hasNotification));
  const [reminderTime, setReminderTime] = useState(
    initialTask?.reminderConfig?.reminderTime || '30 minutos antes'
  );
  const [repeat, setRepeat] = useState(
    initialTask?.reminderConfig?.repeat || 'Una sola vez'
  );

  // Diales de fecha y hora
  const [month, setMonth] = useState(initialDate.month);
  const [day, setDay] = useState(String(initialDate.day));
  const [year, setYear] = useState(String(initialDate.year));
  const [hour, setHour] = useState(parsedTime.hour);
  const [minute, setMinute] = useState(parsedTime.minute);
  const [period, setPeriod] = useState(parsedTime.period);

  const cycleStatus = useCallback(() => {
    const order = ['pendiente', 'en_proceso', 'hecho'];
    setStatus((prev) => order[(order.indexOf(prev) + 1) % order.length]);
  }, []);

  const cyclePriority = useCallback(() => {
    const order = ['importante', 'no_urgente', 'descartable'];
    setPriority((prev) => order[(order.indexOf(prev) + 1) % order.length]);
  }, []);

  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();
      if (!title.trim()) {
        alert('Por favor, escribe un título para el evento.');
        return;
      }

      const formattedTime = `${hour}:${minute} ${period}`;
      const taskData = {
        ...(initialTask || {}),
        id: initialTask?.id || Date.now().toString(),
        title: title.trim(),
        description: description.trim() || 'Sin descripción',
        location: location.trim() || 'Sin ubicación',
        status,
        priority,
        deadline: formattedTime,
        eventTime: `${day} ${month} ${year} · ${formattedTime}`,
        date: { day, month, year },
        isoDate: buildIsoDate(year, month, day),
        hasNotification,
        reminderConfig: hasNotification ? { reminderTime, repeat } : null,
      };

      onSubmitTask(taskData);
      onNavigate('home');
    },
    [
      title, description, location, status, priority,
      hour, minute, period, day, month, year,
      hasNotification, reminderTime, repeat,
      initialTask, onSubmitTask, onNavigate,
    ]
  );

  return {
    fields: {
      title, setTitle,
      description, setDescription,
      location, setLocation,
      status, cycleStatus,
      priority, cyclePriority,
      hasNotification, setHasNotification,
      reminderTime, setReminderTime,
      repeat, setRepeat,
      month, setMonth,
      day, setDay,
      year, setYear,
      hour, setHour,
      minute, setMinute,
      period, setPeriod,
    },
    options: { MONTHS, DAYS, YEARS, HOURS, MINUTES, PERIODS },
    handleSubmit,
  };
}

