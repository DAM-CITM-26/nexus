import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Icon from '../components/Icon';

export default function NoEncontrada({ onNavigate }) {
  return (
    <div className="noPageFound">
      <Header />

      <main className="home-content">
        

        <section className="due-today-section">
          <h2 className="section-title">🧭 Error 404</h2>
          <h4 className="subtitle">Esta página no existe.</h4>
          <hr className="divider" />

          <p className="centrado">
            <Link className="btn enlace-btn" to="/">
              Volver al inicio
            </Link>
          </p>
        </section>
      </main>

      <div>
        <Icon name="NexusTitle" />
      </div>
    </div>
  );
}