
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import BottomNav from '../components/BottomNav';
import Icon from '../components/Icon';

export default function NoEncontrada({ onNavigate }) {
  return (
    <div className="home-page noPageFound">
      <Header />

      <main className="home-content">
        <section className="due-today-section">
          <h2 className="section-title">Error 404</h2>
          <h4 className="subtitle">Esta página no existe.</h4>
          <hr className="divider" />

          <p className="centrado">
            <Link className="save-event-btn enlace-btn" to="/">
              Volver al inicio
            </Link>
          </p>
        </section>
      </main>

      <div className="no-page-logo">
        <Icon name="NexusTitle" />
      </div>
      
      <BottomNav activeTab="home" onNavigate={onNavigate} />

    </div>
  );
}