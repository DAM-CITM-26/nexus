// src/hooks/useCalendar.js
import { useState, useMemo, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  getDayHours,
  getWeekDaysFromDate,
  getMonthMatrix,
  WEEKDAY_HEADERS,
} from '../utils/calendarApi';

const HOUR_HEIGHT = 48;

const PRIORITY_COLORS = {
  importante: '#ef4444',
  no_urgente: '#00bcd4',
  descartable: '#4caf50',
};

function parseHourDecimal(timeStr = '12:00 PM') {
  if (typeof timeStr !== 'string') return 12;
  const match = timeStr.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return 12;
  let h = Number(match[1]);
  const m = Number(match[2]);
  const period = match[3].toUpperCase();
  if (period === 'PM' && h !== 12) h += 12;
  if (period === 'AM' && h === 12) h = 0;
  return h + m / 60;
}

export function useCalendar({ tasks = [], festivos = [] }) {
  const { view = 'semanal', date = '2026-12-15' } = useParams();
  const navigate = useNavigate();
  const [activeTaskId, setActiveTaskId] = useState(null);

  const activeTask = useMemo(
    () => tasks.find((t) => t.id === activeTaskId) || null,
    [tasks, activeTaskId]
  );

  const weekDays = useMemo(() => getWeekDaysFromDate(date), [date]);
  const hours = useMemo(() => getDayHours(0, 23), []);
  const startHourOffset = hours[0]?.value ?? 0;

  const festivoHoy = useMemo(
    () => festivos.find((f) => f.isoDate === date) || null,
    [festivos, date]
  );

  const gridColumns = useMemo(() => {
    const baseCols =
      view === 'diario'
        ? weekDays.filter((d) => d.isoDate === date)
        : weekDays;

    return baseCols.map((colDay) => {
      const colHoliday = festivos.find((f) => f.isoDate === colDay.isoDate) || null;
      const positionedTasks = tasks
        .filter((t) => t.isoDate === colDay.isoDate)
        .map((task) => {
          const startDecimal = parseHourDecimal(task.deadline);
          return {
            ...task,
            topPx: Math.max(0, (startDecimal - startHourOffset) * HOUR_HEIGHT),
            heightPx: (task.durationHours || 2) * HOUR_HEIGHT,
          };
        });

      return {
        ...colDay,
        holiday: colHoliday,
        tasks: positionedTasks,
      };
    });
  }, [view, weekDays, date, tasks, festivos, startHourOffset]);

  const monthDays = useMemo(() => {
    const [y, m] = date.split('-').map(Number);
    return getMonthMatrix(y, m - 1).map((cell) => {
      if (cell.isEmpty) return cell;

      return {
        ...cell,
        isSelected: cell.isoDate === date,
        holiday: festivos.find((f) => f.isoDate === cell.isoDate) || null,
        hasTasks: tasks.some((t) => t.isoDate === cell.isoDate),
      };
    });
  }, [date, tasks, festivos]);

  const handleSelectView = useCallback(
    (newView) => navigate(`/calendar/${newView}/${date}`),
    [navigate, date]
  );

  const handleSelectDate = useCallback(
    (newIsoDate) => navigate(`/calendar/${view}/${newIsoDate}`),
    [navigate, view]
  );

  const handleShiftWeek = useCallback(
    (daysOffset) => {
      const current = new Date(`${date}T12:00:00`);
      current.setDate(current.getDate() + daysOffset);
      const yyyy = current.getFullYear();
      const mm = String(current.getMonth() + 1).padStart(2, '0');
      const dd = String(current.getDate()).padStart(2, '0');
      navigate(`/calendar/${view}/${yyyy}-${mm}-${dd}`);
    },
    [navigate, view, date]
  );

  const handleShiftMonth = useCallback(
    (monthsOffset) => {
      const [y, m] = date.split('-').map(Number);
      const nextDate = new Date(y, m - 1 + monthsOffset, 1, 12);
      const yyyy = nextDate.getFullYear();
      const mm = String(nextDate.getMonth() + 1).padStart(2, '0');
      const dd = String(nextDate.getDate()).padStart(2, '0');
      navigate(`/calendar/${view}/${yyyy}-${mm}-${dd}`);
    },
    [navigate, view, date]
  );

  const goToDayView = useCallback(
    (isoDate) => navigate(`/calendar/diario/${isoDate}`),
    [navigate]
  );

  const goToEditTask = useCallback(
    (task) => {
      setActiveTaskId(null);
      navigate(`/edit/${task.id}`);
    },
    [navigate]
  );

  const goToTab = useCallback(
    (tab) => navigate(`/${tab === 'home' ? '' : tab}`),
    [navigate]
  );

  return {
    view,
    date,
    weekDays,
    hours,
    hourHeight: HOUR_HEIGHT,
    gridColumns,
    monthDays,
    weekdayHeaders: WEEKDAY_HEADERS,
    festivoHoy,
    activeTask,
    setActiveTaskId,
    handleSelectView,
    handleSelectDate,
    handleShiftWeek,
    handleShiftMonth,
    goToDayView,
    goToEditTask,
    goToTab,
  };
}

export function useWeekNavigator({
  currentView = 'semanal',
  weekDays = [],
  selectedIsoDate,
  tasks = [],
  festivos = [],
  onShiftWeek,
  onShiftMonth,
}) {
  return useMemo(() => {
    const isMonthly = currentView === 'mensual';

    const activeDate = selectedIsoDate
      ? new Date(`${selectedIsoDate}T12:00:00`)
      : new Date();

    const headerTitle = isMonthly
      ? `${activeDate.toLocaleDateString('es-ES', { month: 'long' })} ${activeDate.getFullYear()}`
      : `${weekDays[0]?.monthName || ''} ${weekDays[0]?.year || ''}`;

    const handlePrev = () => {
      if (isMonthly && onShiftMonth) onShiftMonth(-1);
      else onShiftWeek?.(-7);
    };

    const handleNext = () => {
      if (isMonthly && onShiftMonth) onShiftMonth(1);
      else onShiftWeek?.(7);
    };

    const stripDays = weekDays.map((day) => {
      const dayHasTasks = tasks.some((t) => t.isoDate === day.isoDate);
      const dayHoliday = festivos.find((f) => f.isoDate === day.isoDate) || null;

      return {
        ...day,
        isSelected: day.isoDate === selectedIsoDate,
        hasEvents: dayHasTasks || Boolean(dayHoliday),
        holidayTitle: dayHoliday ? dayHoliday.title : null,
      };
    });

    return {
      isMonthly,
      headerTitle,
      stripDays,
      handlePrev,
      handleNext,
    };
  }, [currentView, weekDays, selectedIsoDate, tasks, festivos, onShiftWeek, onShiftMonth]);
}

export function useWeeklyWidget({ tasks = [], festivos = [] }) {
  return useMemo(() => {
    const today = new Date();
    const rawMonthYear = new Intl.DateTimeFormat('es-ES', {
      month: 'long',
      year: 'numeric',
    }).format(today);
    const title = rawMonthYear.charAt(0).toUpperCase() + rawMonthYear.slice(1);

    const dayOfWeek = today.getDay();
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(today);
    monday.setDate(today.getDate() + diffToMonday);

    const dayFormatter = new Intl.DateTimeFormat('es-ES', { weekday: 'short' });

    const days = Array.from({ length: 7 }, (_, i) => {
      const current = new Date(monday);
      current.setDate(monday.getDate() + i);

      const yyyy = current.getFullYear();
      const mm = String(current.getMonth() + 1).padStart(2, '0');
      const dd = String(current.getDate()).padStart(2, '0');
      const isoDate = `${yyyy}-${mm}-${dd}`;

      const dayTasks = tasks.filter((t) => t.isoDate === isoDate);
      const dayHoliday = festivos.find((f) => f.isoDate === isoDate);
      const firstTask = dayTasks[0];

      const rawWeekday = dayFormatter.format(current).replace('.', '');
      const dayLabel = rawWeekday.charAt(0).toUpperCase() + rawWeekday.slice(1);

      let dotColor = null;
      if (dayHoliday) dotColor = '#d97706';
      else if (firstTask) dotColor = PRIORITY_COLORS[firstTask.priority] || '#d99b4e';

      return {
        isoDate,
        day: dayLabel,
        date: current.getDate(),
        isToday: current.toDateString() === today.toDateString(),
        hasEvent: dayTasks.length > 0 || Boolean(dayHoliday),
        dotColor,
        holidayTitle: dayHoliday ? dayHoliday.title : null,
      };
    });

    return { title, days };
  }, [tasks, festivos]);
}