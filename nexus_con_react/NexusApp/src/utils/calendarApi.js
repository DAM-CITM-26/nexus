// Genera las 24 horas del día (o el rango que elijas, ej. 0 a 23 o 7 a 21)
export function getDayHours(startHour = 0, endHour = 23) {
  return Array.from({ length: endHour - startHour + 1 }, (_, i) => {
    const hour = startHour + i;
    return {
      value: hour,
      label: `${String(hour).padStart(2, '0')}:00`,
    };
  });
}

// Dada una fecha cualquiera (ej. "2026-10-07"), devuelve los 7 días (Lunes a Domingo) de esa semana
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

    const isoDate = current.toISOString().split('T')[0]; // "2026-10-05"
    const rawLabel = formatter.format(current).replace('.', ''); // "lun", "mar"...

    return {
      isoDate,
      dayNumber: String(current.getDate()),
      dayLabel: rawLabel.toLowerCase(),
      monthName: current.toLocaleDateString('es-ES', { month: 'long' }),
      year: String(current.getFullYear()),
    };
  });
}

// Genera todos los días de un mes completo para la vista "Mensual"
export function getMonthMatrix(year, monthIndex) {
  const firstDay = new Date(year, monthIndex, 1);
  const lastDay = new Date(year, monthIndex + 1, 0);
  const days = [];

  for (let d = 1; d <= lastDay.getDate(); d++) {
    const current = new Date(year, monthIndex, d, 12);
    days.push({
      isoDate: current.toISOString().split('T')[0],
      dayNumber: String(d),
    });
  }
  return days;
}