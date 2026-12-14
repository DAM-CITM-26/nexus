export const COMUNIDADES_ES = [
  { code: 'ALL', name: 'España (Solo Nacionales)' },
  { code: 'ES-AN', name: 'Andalucía' },
  { code: 'ES-AR', name: 'Aragón' },
  { code: 'ES-AS', name: 'Asturias' },
  { code: 'ES-IB', name: 'Islas Baleares' },
  { code: 'ES-CN', name: 'Canarias' },
  { code: 'ES-CB', name: 'Cantabria' },
  { code: 'ES-CL', name: 'Castilla y León' },
  { code: 'ES-CM', name: 'Castilla-La Mancha' },
  { code: 'ES-CT', name: 'Cataluña' },
  { code: 'ES-VC', name: 'Comunidad Valenciana' },
  { code: 'ES-EX', name: 'Extremadura' },
  { code: 'ES-GA', name: 'Galicia' },
  { code: 'ES-MD', name: 'Madrid' },
  { code: 'ES-MC', name: 'Región de Murcia' },
  { code: 'ES-NC', name: 'Navarra' },
  { code: 'ES-PV', name: 'País Vasco' },
  { code: 'ES-RI', name: 'La Rioja' },
];

export async function obtenerFestivos(year, regionCode = 'ES-CT') {
  const url = `https://date.nager.at/api/v3/PublicHolidays/${year}/ES`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Error HTTP ${response.status} al cargar los festivos`);
  }

  const data = await response.json();

  return data
    .filter((festivo) => {
      if (festivo.counties === null) return true; // Nacional
      if (regionCode === 'ALL') return false;
      return festivo.counties.includes(regionCode); // Autonómico
    })
    .map((festivo) => ({
      id: `festivo-${festivo.date}-${festivo.localName}`,
      title: festivo.localName,
      isoDate: festivo.date, // Formato "YYYY-MM-DD"
      isNational: festivo.counties === null,
    }));
}