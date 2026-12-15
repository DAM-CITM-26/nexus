// src/utils/progressData.js
//
// Convierte la lista de tareas en las filas que dibuja el gráfico, según la vista.
//
// ASUMO que cada tarea tiene:
//   date:      'YYYY-MM-DD'
//   completed: boolean
//   category:  'descartable' | 'no_urgente' | 'importante'
// Si tus campos se llaman distinto, solo hay que tocar este archivo.

export const MONTHS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];
const MONTHS_SHORT = ['en', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const DAYS_SHORT = ['lun', 'mar', 'mie', 'jue', 'vie', 'sab', 'dom'];

const CATEGORIES = [
  { id: 'descartable', label: 'Descart', color: '#8fe388' },
  { id: 'no_urgente', label: 'No Urg.', color: '#7ec8f0' },
  { id: 'importante', label: 'Important', color: '#ff7b7b' },
];

// ---------- utilidades de fecha ----------
const pad = (n) => String(n).padStart(2, '0');

// 'YYYY-MM-DD' en hora local (evita líos de zona horaria con toISOString)
export function dateKey(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function getMonday(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
}

// Mueve la fecha un "periodo" hacia atrás (-1) o adelante (+1) según la vista
export function shiftDate(view, date, dir) {
  const d = new Date(date);
  if (view === 'anual') d.setFullYear(d.getFullYear() + dir);
  if (view === 'mensual') { d.setDate(1); d.setMonth(d.getMonth() + dir); }
  if (view === 'semanal') d.setDate(d.getDate() + 7 * dir);
  if (view === 'diario') d.setDate(d.getDate() + dir);
  return d;
}

// Texto que sale bajo las pestañas
export function getPeriodLabel(view, date) {
  const y = date.getFullYear();
  const month = MONTHS[date.getMonth()];
  if (view === 'anual') return `${y}`;
  if (view === 'mensual') return `${month}, ${y}`;
  if (view === 'diario') return `${date.getDate()} de ${month}, ${y}`;
  const monday = getMonday(date);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  return `[${monday.getDate()}-${sunday.getDate()}], ${MONTHS[monday.getMonth()]}, ${monday.getFullYear()}`;
}

// ---------- conteo ----------
const count = (list) => ({
  done: list.filter((t) => t.completed).length,
  total: list.length,
});

const byCategory = (list) =>
  CATEGORIES.map((c) => ({
    key: c.id,
    label: c.label,
    color: c.color,
    ...count(list.filter((t) => t.category === c.id)),
  }));

// ---------- una función por vista ----------
// Devuelve: { rows, rowHeight, showBarText, summary? }
export function buildProgress(view, tasks, date) {
  if (view === 'anual') {
    const y = date.getFullYear();
    const rows = MONTHS_SHORT.map((label, i) => ({
      key: label,
      label,
      ...count(tasks.filter((t) => t.date?.startsWith(`${y}-${pad(i + 1)}`))),
    }));
    return { rows, rowHeight: 30, showBarText: false };
  }

  if (view === 'mensual') {
    const prefix = `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;
    const list = tasks.filter((t) => t.date?.startsWith(prefix));
    const rows = [
      // Fila "Total": barra llena y a la derecha el número de tareas (no un %)
      { key: 'total', label: 'Total', done: list.length, total: list.length, fixedValue: list.length },
      ...byCategory(list),
    ];
    return { rows, rowHeight: 40, showBarText: false };
  }

  if (view === 'semanal') {
    const monday = getMonday(date);
    const rows = DAYS_SHORT.map((label, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      return { key: label, label, ...count(tasks.filter((t) => t.date === dateKey(d))) };
    });
    return { rows, rowHeight: 52, showBarText: true };
  }

  // diario
  const list = tasks.filter((t) => t.date === dateKey(date));
  return {
    rows: byCategory(list),
    rowHeight: 40,
    showBarText: true,
    summary: count(list), // barra superior "5 / 9  55%"
  };
}
