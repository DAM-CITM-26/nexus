// src/pages/SettingsPage.jsx
import './SettingsPage.css';
import Header from '../components/Header';
import BottomNav from '../components/BottomNav';
import SettingsAccordion from '../components/SettingsAccordion';
import { useTasksContext } from '../context/TasksContext';
import { useCalendar } from '../hooks/useCalendar';
import { useAppearance, usePersistentState } from '../hooks/useAppearance';

export default function SettingsPage() {
  // Igual que CalendarPage / ProgressPage: las tareas vienen del contexto.
  // useCalendar solo se usa para navegar con el BottomNav (goToTab).
  const { tasks } = useTasksContext();
  const { goToTab } = useCalendar({ tasks, festivos: [] });

  const { theme, setTheme, highContrast, setHighContrast, largeText, setLargeText } =
    useAppearance();

  const [notifReminders, setNotifReminders] = usePersistentState('notif-reminders', true);
  const [notifHolidays, setNotifHolidays] = usePersistentState('notif-holidays', false);

  const sections = [
    {
      id: 'accesibilidad',
      label: 'Accesibilidad',
      icon: 'access',
      defaultOpen: true,
      items: [
        { id: 'contraste', label: 'Contraste', active: highContrast, onClick: () => setHighContrast((v) => !v) },
        { id: 'ayudas', label: 'Ayudas visuales', active: largeText, onClick: () => setLargeText((v) => !v) },
      ],
    },
    {
      id: 'estilos',
      label: 'Estilos / Temas',
      icon: 'eye',
      defaultOpen: true,
      items: [
        { id: 'claro', label: 'Claro', active: theme === 'claro', onClick: () => setTheme('claro') },
        { id: 'oscuro', label: 'Oscuro', active: theme === 'oscuro', onClick: () => setTheme('oscuro') },
      ],
    },
    {
      id: 'notificaciones',
      label: 'Notificaciones',
      icon: 'bell',
      defaultOpen: false,
      // El Figma no muestra qué hay dentro: estas dos opciones son un ejemplo, cámbialas
      items: [
        { id: 'recordatorios', label: 'Recordatorios de tareas', active: notifReminders, onClick: () => setNotifReminders((v) => !v) },
        { id: 'festivos', label: 'Avisos de festivos', active: notifHolidays, onClick: () => setNotifHolidays((v) => !v) },
      ],
    },
    {
      id: 'dispositivos',
      label: 'Otros dispositivos',
      icon: 'plus',
      defaultOpen: true,
      items: [
        // TODO: enlazar con la lógica / ruta que corresponda
        { id: 'conectar', label: 'Conectar nuevo', onClick: () => {} },
        { id: 'registro', label: 'Registro dispositivos', onClick: () => {} },
      ],
    },
  ];

  return (
    <div className="settings-page">
      <Header />

      <main className="settings-content">
        <SettingsAccordion sections={sections} />
      </main>

      <BottomNav activeTab="settings" onNavigate={goToTab} />
    </div>
  );
}
