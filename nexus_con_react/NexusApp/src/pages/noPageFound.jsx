// src/pages/NotFoundPage.jsx
import Header from '../components/Header';
import CalendarWidget from '../components/CalendarWidget';
import Icon from '../components/Icon';

export default function NotFoundPage({ onNavigate }) {
  return (
    <div className="noPageFound">
      <Header />

      <main className="home-content">
        
        <section className="due-today-section">
          <h2 className="section-title">Error 404</h2>
          <h4 className="subtitle">This page is not in our directory</h4>
          <hr className="divider" />
        </section>
      </main>

      <div>
        <Icon name="NexusTitle" />
      </div>
    </div>
  );
}