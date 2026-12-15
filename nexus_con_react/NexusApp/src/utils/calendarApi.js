// src/utils/calendarApi.js

export const WEEKDAY_HEADERS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

// Genera las 24 horas del día (0 a 23)
export function getDayHours(startHour = 0, endHour = 23) {
  return Array.from({ length: endHour - startHour + 1 }, (_, i) => {
    const hour = startHour + i;
    return {
      value: hour,
      label: `${String(hour).padStart(2, '0')}:00`,
    };
  });
}

// Dada una fecha cualquiera ("YYYY-MM-DD"), devuelve los 7 días (Lunes a Domingo) de esa semana
export function getWeekDaysFromDate(dateString) {
  const baseDate = dateString ? new Date(`${dateString}T12:00:00`) : new Date();
  const dayOfWeek = baseDate.getDay(); // 0 (Dom) a 6 (Sáb)
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

  const monday = new Date(baseDate);
  monday.setDate(baseDate.getDate() + diffToMonday);

  const formatter = new Intl.DateTimeFormat('es-ES', { weekday: 'short' });

  return Array.from({ length: 7 }, (_, i) => {
    const current = new Date(monday);
    current.setDate(monday.getDate() + i);

    const yyyy = current.getFullYear();
    const mm = String(current.getMonth() + 1).padStart(2, '0');
    const dd = String(current.getDate()).padStart(2, '0');
    const isoDate = `${yyyy}-${mm}-${dd}`;
    const rawLabel = formatter.format(current).replace('.', '');

    return {
      isoDate,
      dayNumber: String(current.getDate()),
      dayLabel: rawLabel.toLowerCase(),
      monthName: current.toLocaleDateString('es-ES', { month: 'long' }),
      year: String(current.getFullYear()),
    };
  });
}

// Genera la matriz mensual alineada a Lunes (incluye huecos vacíos antes del día 1)
export function getMonthMatrix(year, monthIndex) {
  const firstDay = new Date(year, monthIndex, 1);
  const lastDay = new Date(year, monthIndex + 1, 0);

  // Convertimos 0 (Dom) - 6 (Sáb) al sistema europeo: 0 (Lun) - 6 (Dom)
  const rawDay = firstDay.getDay();
  const leadingEmptyDays = rawDay === 0 ? 6 : rawDay - 1;

  const cells = [];

  for (let e = 0; e < leadingEmptyDays; e++) {
    cells.push({
      id: `empty-${year}-${monthIndex}-${e}`,
      isEmpty: true,
    });
  }

  for (let d = 1; d <= lastDay.getDate(); d++) {
    const current = new Date(year, monthIndex, d, 12);
    const yyyy = current.getFullYear();
    const mm = String(current.getMonth() + 1).padStart(2, '0');
    const dd = String(d).padStart(2, '0');

    cells.push({
      id: `${yyyy}-${mm}-${dd}`,
      isoDate: `${yyyy}-${mm}-${dd}`,
      dayNumber: String(d),
      isEmpty: false,
    });
  }

  return cells;
}