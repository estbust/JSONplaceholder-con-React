import { useMemo, useState } from 'react';
import { EmptyState } from '../components/EmptyState.jsx';
import { ErrorBanner } from '../components/ErrorBanner.jsx';
import { CloseIcon, SearchIcon, UsersIcon } from '../components/Icons.jsx';
import { LoadingSkeleton } from '../components/LoadingSkeleton.jsx';
import { UserCard } from '../components/UserCard.jsx';
import { useAppData } from '../hooks/useAppData.js';
import { MESSAGES } from '../utils/messages.js';

export function UsersPage() {
  const { users, loadingUsers, error, refreshData } = useAppData();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredUsers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return users;
    }

    return users.filter((user) => {
      const name = (user.name || '').toLowerCase();
      const email = (user.email || '').toLowerCase();
      const company = (user.company?.name || '').toLowerCase();
      const username = (user.username || '').toLowerCase();
      return (
        name.includes(query) ||
        email.includes(query) ||
        company.includes(query) ||
        username.includes(query)
      );
    });
  }, [users, searchQuery]);

  return (
    <div>
      <header className="page-header">
        <div className="page-title-group">
          <span className="page-eyebrow">Directorio</span>
          <h1 className="page-title">Usuarios</h1>
          <p className="page-description">
            Consulta los perfiles registrados y explora las publicaciones de cada autor.
          </p>
        </div>

        {!loadingUsers && (
          <span className="badge badge-accent">
            {filteredUsers.length} {filteredUsers.length === 1 ? 'usuario' : 'usuarios'}
          </span>
        )}
      </header>

      <ErrorBanner message={error} onRetry={refreshData} />

      <div className="toolbar">
        <div className="search-field">
          <span className="search-icon">
            <SearchIcon size={17} />
          </span>
          <input
            type="search"
            className="input search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por nombre, correo o empresa..."
            aria-label="Buscar usuarios por nombre, correo o empresa"
          />
          {searchQuery && (
            <button
              type="button"
              className="clear-input-btn"
              onClick={() => setSearchQuery('')}
              aria-label="Limpiar búsqueda"
            >
              <CloseIcon size={14} />
            </button>
          )}
        </div>
      </div>

      {loadingUsers ? (
        <LoadingSkeleton label={MESSAGES.LOADING.USERS} count={6} variant="users" />
      ) : users.length === 0 ? (
        <EmptyState
          icon={<UsersIcon size={24} />}
          title={MESSAGES.EMPTY.NO_USERS}
          description="No se encontraron registros de usuarios en este momento."
          action={
            <button type="button" className="btn btn-secondary" onClick={refreshData}>
              Recargar usuarios
            </button>
          }
        />
      ) : filteredUsers.length === 0 ? (
        <EmptyState
          icon={<SearchIcon size={24} />}
          title="Sin coincidencias"
          description={`No encontramos usuarios que coincidan con “${searchQuery.trim()}”.`}
          action={
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setSearchQuery('')}
            >
              Limpiar búsqueda
            </button>
          }
        />
      ) : (
        <section className="users-grid" aria-label="Listado de usuarios">
          {filteredUsers.map((user) => (
            <UserCard key={user.id} user={user} />
          ))}
        </section>
      )}
    </div>
  );
}
