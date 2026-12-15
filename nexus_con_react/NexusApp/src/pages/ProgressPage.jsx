// src/pages/CalendarPage.jsx
import { useEffect } from 'react';
import './CalendarPages.css';
import Header from '../components/Header';
import BottomNav from '../components/BottomNav';
import TaskOverlay from '../components/TaskOverlay';
import CalendarViewTabs from '../components/CalendarViewTabs';
import WeekNavigatorStrip from '../components/WeekNavigatorStrip';
import ScheduleTimeGrid from '../components/ScheduleTimeGrid';
import { useCalendar } from '../hooks/useCalendar';
import { COMUNIDADES_ES } from '../data/api';

export default function CalendarPage({
  tasks = []
}) {

  return (
  <div className="progress-page">
    <Header />
    <div>
      <p>Esta es la pagina de progreso</p>

    </div>
  </div>
  );
}