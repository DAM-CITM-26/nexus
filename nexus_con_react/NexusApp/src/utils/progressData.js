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


// ---------- lectura tolerante de los campos de una tarea ----------
const norm = (v) =>
  String(v ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// Busca la fecha en los nombres de campo más habituales y la devuelve como 'YYYY-MM-DD'
const DATE_FIELDS = ['date', 'fecha', 'dueDate', 'due_date', 'startDate', 'start_date', 'start', 'day', 'scheduledAt', 'datetime'];
export function getTaskDate(t) {
  for (const f of DATE_FIELDS) {
    const v = t[f];
    if (!v) continue;
    if (v instanceof Date) return dateKey(v);
    if (typeof v === 'number') return dateKey(new Date(v));
    if (typeof v === 'string') {
      const m = v.match(/^(\d{4}-\d{2}-\d{2})/);
      if (m) return m[1];
      const parsed = new Date(v);
      if (!isNaN(parsed)) return dateKey(parsed);
    }
  }

  // Reserva: cualquier otro campo con pinta de fecha (salvo id y fechas de creación)
  for (const [k, v] of Object.entries(t)) {
    if (/creat|updat|modif|^id$/i.test(k)) continue;
    if (v instanceof Date) return dateKey(v);
    if (typeof v !== 'string') continue;
    const iso = v.match(/^(\d{4}-\d{2}-\d{2})/);
    if (iso) return iso[1];
    const dmy = v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/); // 15/12/2026
    if (dmy) return `${dmy[3]}-${pad(dmy[2])}-${pad(dmy[1])}`;
  }
  return '';
}

// Una tarea está hecha si completed es true o su status es "completada"/"done"...
const DONE_STATUS = ['completada', 'completado', 'completed', 'done', 'hecha', 'hecho', 'finalizada', 'terminada'];
const isDone = (t) => t.completed === true || DONE_STATUS.includes(norm(t.status));

// Categoría normalizada (acepta "Importante", "importante", "No urgente"...)
function categoryOf(t) {
  const raw = norm(t.category ?? t.categoria ?? t.priority ?? t.prioridad ?? t.type ?? t.tipo);
  if (raw.includes('descart')) return 'descartable';
  if (raw.includes('no') && raw.includes('urg')) return 'no_urgente';
  if (raw.includes('import')) return 'importante';
  return '';
}

// ---------- conteo ----------
const count = (list) => ({
  done: list.filter(isDone).length,
  total: list.length,
});

const byCategory = (list) =>
  CATEGORIES.map((c) => ({
    key: c.id,
    label: c.label,
    color: c.color,
    ...count(list.filter((t) => categoryOf(t) === c.id)),
  }));

// ---------- una función por vista ----------
// Devuelve: { rows, rowHeight, showBarText, summary? }
export function buildProgress(view, tasks, date) {
  if (view === 'anual') {
    const y = date.getFullYear();
    const rows = MONTHS_SHORT.map((label, i) => ({
      key: label,
      label,
      ...count(tasks.filter((t) => getTaskDate(t).startsWith(`${y}-${pad(i + 1)}`))),
    }));
    return { rows, rowHeight: 30, showBarText: false };
  }

  if (view === 'mensual') {
    const prefix = `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;
    const list = tasks.filter((t) => getTaskDate(t).startsWith(prefix));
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
      return { key: label, label, ...count(tasks.filter((t) => getTaskDate(t) === dateKey(d))) };
    });
    return { rows, rowHeight: 52, showBarText: true };
  }

  // diario
  const list = tasks.filter((t) => getTaskDate(t) === dateKey(date));
  return {
    rows: byCategory(list),
    rowHeight: 40,
    showBarText: true,
    summary: count(list), // barra superior "5 / 9  55%"
  };
}

// ---------- tareas del periodo y agrupación por estatus ----------

// Tareas que caen dentro del periodo que muestra el gráfico (año, mes, semana o día)
export function getPeriodTasks(view, tasks, date) {
  const y = date.getFullYear();
  let inRange;

  if (view === 'anual') {
    inRange = (k) => k.startsWith(`${y}-`);
  } else if (view === 'mensual') {
    const prefix = `${y}-${pad(date.getMonth() + 1)}`;
    inRange = (k) => k.startsWith(prefix);
  } else if (view === 'semanal') {
    const monday = getMonday(date);
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    const from = dateKey(monday);
    const to = dateKey(sunday);
    inRange = (k) => k >= from && k <= to;
  } else {
    const day = dateKey(date);
    inRange = (k) => k === day;
  }

  return tasks
    .filter((t) => {
      const k = getTaskDate(t);
      return k && inRange(k);
    })
    .sort((a, b) => getTaskDate(a).localeCompare(getTaskDate(b)));
}

// Hechas / En proceso / Pendientes
export function groupByStatus(list) {
  const groups = { hechas: [], proceso: [], pendientes: [] };
  list.forEach((t) => {
    const s = norm(t.status);
    if (isDone(t)) groups.hechas.push(t);
    else if (/proceso|progress|curso|doing/.test(s)) groups.proceso.push(t);
    else groups.pendientes.push(t);
  });
  return groups;
}

// '2026-12-15' -> '15/12'
export function formatShortDate(task) {
  const [, m, d] = getTaskDate(task).split('-');
  return d && m ? `${d}/${m}` : '';
}

// ---------- ayudantes para la página de búsqueda ----------

// 'hechas' | 'proceso' | 'pendientes' (misma regla que groupByStatus)
export function getStatusKey(t) {
  if (isDone(t)) return 'hechas';
  if (/proceso|progress|curso|doing/.test(norm(t.status))) return 'proceso';
  return 'pendientes';
}

// Lee la hora de la tarea en varios formatos: '20:00', '8:00 PM', '2026-12-15T20:00'
function parseTime(t) {
  const raw = String(t.time ?? t.hora ?? t.startTime ?? t.start_time ?? t.start ?? '');
  const m = raw.match(/(\d{1,2}):(\d{2})/);
  if (!m) return null;
  let h = Number(m[1]);
  const ap = raw.match(/\b(am|pm)\b/i);
  if (ap) {
    const pm = ap[1].toLowerCase() === 'pm';
    if (pm && h < 12) h += 12;
    if (!pm && h === 12) h = 0;
  }
  return { h, min: Number(m[2]) };
}

// '8:00 PM' (vacío si la tarea no tiene hora)
export function getTaskTime(t) {
  const p = parseTime(t);
  if (!p) return '';
  return `${p.h % 12 || 12}:${pad(p.min)} ${p.h >= 12 ? 'PM' : 'AM'}`;
}

// Clave para ordenar por fecha y, dentro del mismo día, por hora.
// Las tareas sin fecha o sin hora van al final.
export function getTaskSortKey(t) {
  const p = parseTime(t);
  const time = p ? `${pad(p.h)}:${pad(p.min)}` : '99:99';
  return `${getTaskDate(t) || '9999-99-99'} ${time}`;
}
