// src/pages/CalendarPage.jsx
import { useEffect } from 'react';
import './CalendarPages.css';
import Header from '../components/Header';
import BottomNav from '../components/BottomNav';
import TaskOverlay from '../components/TaskOverlay';
import ProgressViewTabs from '../components/ProgressViewTabs';
import WeekNavigatorStrip from '../components/WeekNavigatorStrip';
import ScheduleTimeGrid from '../components/ScheduleTimeGrid';
import { useCalendar } from '../hooks/useCalendar';
import { COMUNIDADES_ES } from '../data/api';

export default function CalendarPage({
  tasks = []
}) {
  const {
    view,
    handleSelectView,
  } = useCalendar({ tasks })
  return (
  <div className="calendar-page">
    <Header />
    {/* Pestañas: Mensual | Semanal | Diario */}
    <ProgressViewTabs currentView={view} onSelectView={handleSelectView} />
  </div>
  
  );
}