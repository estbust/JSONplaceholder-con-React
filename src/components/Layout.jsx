import { Link, Outlet } from 'react-router-dom';
import { Navbar } from './Navbar.jsx';
import { Toast } from './Toast.jsx';

export function Layout() {
  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Saltar al contenido principal
      </a>

      <Navbar />
      <Toast />

      <main id="main-content" className="main-content">
        <div className="container">
          <Outlet />
        </div>
      </main>

      <footer className="app-footer">
        <div className="container footer-inner">
          <span>Folio — Gestión editorial con JSONPlaceholder API</span>
          <div className="footer-links">
            <Link to="/">Inicio</Link>
            <Link to="/users">Usuarios</Link>
            <Link to="/posts">Publicaciones</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
