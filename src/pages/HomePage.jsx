import { Link } from 'react-router-dom';
import { ErrorBanner } from '../components/ErrorBanner.jsx';
import { ArrowRightIcon, PostsIcon, UsersIcon } from '../components/Icons.jsx';
import { useAppData } from '../hooks/useAppData.js';

export function HomePage() {
  const { users, posts, loadingUsers, loadingPosts, error, refreshData } = useAppData();

  const avgPostsPerUser =
    users.length > 0 && posts.length > 0
      ? Math.round((posts.length / users.length) * 10) / 10
      : 0;

  return (
    <div>
      <section className="hero-panel" aria-labelledby="home-hero-title">
        <div className="hero-content">
          <span className="page-eyebrow">Panel Editorial · JSONPlaceholder</span>
          <h1 id="home-hero-title" className="hero-title">
            Explora usuarios y gestiona publicaciones con claridad.
          </h1>
          <p className="hero-subtitle">
            Consulta el directorio completo de autores, revisa sus publicaciones individuales y
            crea, edita o elimina artículos en tiempo real desde una interfaz limpia y adaptable.
          </p>
          <div className="hero-actions">
            <Link to="/users" className="btn btn-primary">
              <UsersIcon size={17} />
              <span>Explorar usuarios</span>
            </Link>
            <Link to="/posts" className="btn btn-secondary">
              <PostsIcon size={17} />
              <span>Ver publicaciones</span>
            </Link>
          </div>
        </div>
      </section>

      <ErrorBanner message={error} onRetry={refreshData} />

      <section aria-label="Resumen de datos cargados" className="metrics-grid">
        <article className="card metric-card">
          <div className="metric-header">
            <span>Usuarios registrados</span>
            <span className="metric-icon">
              <UsersIcon size={18} />
            </span>
          </div>
          <p className="metric-value">
            {loadingUsers ? '—' : users.length}
          </p>
          <p className="metric-caption">
            {loadingUsers
              ? 'Cargando directorio de usuarios...'
              : 'Perfiles disponibles con correo, empresa y detalle'}
          </p>
        </article>

        <article className="card metric-card">
          <div className="metric-header">
            <span>Publicaciones activas</span>
            <span className="metric-icon">
              <PostsIcon size={18} />
            </span>
          </div>
          <p className="metric-value">
            {loadingPosts ? '—' : posts.length}
          </p>
          <p className="metric-caption">
            {loadingPosts
              ? 'Cargando catálogo de publicaciones...'
              : 'Artículos disponibles para lectura, edición y gestión'}
          </p>
        </article>

        <article className="card metric-card">
          <div className="metric-header">
            <span>Promedio por autor</span>
            <span className="metric-icon">
              <ArrowRightIcon size={18} />
            </span>
          </div>
          <p className="metric-value">
            {loadingUsers || loadingPosts ? '—' : avgPostsPerUser}
          </p>
          <p className="metric-caption">
            Publicaciones por usuario en la sesión actual
          </p>
        </article>
      </section>

      <section aria-label="Accesos rápidos" className="sections-grid">
        <article className="card card-interactive feature-card">
          <div className="feature-card-body">
            <span className="badge badge-accent" style={{ alignSelf: 'flex-start' }}>
              Directorio
            </span>
            <h2 className="feature-card-title">Usuarios</h2>
            <p className="feature-card-text">
              Busca personas por nombre, correo electrónico o empresa. Accede al perfil de cada
              autor para consultar y administrar únicamente sus publicaciones.
            </p>
          </div>
          <div>
            <Link to="/users" className="btn btn-soft">
              <span>Ir a Usuarios</span>
              <ArrowRightIcon size={16} />
            </Link>
          </div>
        </article>

        <article className="card card-interactive feature-card">
          <div className="feature-card-body">
            <span className="badge badge-accent" style={{ alignSelf: 'flex-start' }}>
              Gestión CRUD
            </span>
            <h2 className="feature-card-title">Publicaciones</h2>
            <p className="feature-card-text">
              Filtra publicaciones por autor o palabras clave, crea nuevos artículos con validación
              inmediata, edita contenido existente y elimina publicaciones con confirmación.
            </p>
          </div>
          <div>
            <Link to="/posts" className="btn btn-soft">
              <span>Ir a Publicaciones</span>
              <ArrowRightIcon size={16} />
            </Link>
          </div>
        </article>
      </section>
    </div>
  );
}
