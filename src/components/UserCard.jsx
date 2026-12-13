import { Link } from 'react-router-dom';
import { ArrowRightIcon, BuildingIcon, MailIcon } from './Icons.jsx';

function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'US';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function UserCard({ user }) {
  const companyName = user.company?.name || 'Empresa no registrada';

  return (
    <article className="card card-interactive user-card">
      <div>
        <div className="user-card-top">
          <div className="avatar" aria-hidden="true">
            {getInitials(user.name)}
          </div>
          <div className="user-card-identity">
            <h2 className="user-name">{user.name}</h2>
            {user.username && <p className="user-username">@{user.username}</p>}
          </div>
        </div>

        <div className="user-meta-list" style={{ marginTop: '1rem' }}>
          <div className="user-meta-item" title={user.email}>
            <MailIcon size={15} />
            <span className="user-meta-value">{user.email}</span>
          </div>
          <div className="user-meta-item" title={companyName}>
            <BuildingIcon size={15} />
            <span className="user-meta-value">{companyName}</span>
          </div>
        </div>
      </div>

      <Link to={`/users/${user.id}`} className="btn btn-soft" style={{ width: '100%' }}>
        <span>Ver publicaciones</span>
        <ArrowRightIcon size={16} />
      </Link>
    </article>
  );
}
