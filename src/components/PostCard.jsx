import { Link } from 'react-router-dom';
import { EditIcon, TrashIcon, UserIcon } from './Icons.jsx';

export function PostCard({ post, authorName, showAuthorLink = true, onEdit, onDelete }) {
  const resolvedAuthor = authorName || `Usuario #${post.userId}`;

  return (
    <article className="card card-interactive post-card">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div className="post-card-meta">
          {showAuthorLink ? (
            <Link
              to={`/users/${post.userId}`}
              className="post-author-link"
              title={`Ver publicaciones de ${resolvedAuthor}`}
            >
              <UserIcon size={14} />
              <span className="post-author-name">{resolvedAuthor}</span>
            </Link>
          ) : (
            <span className="post-author-link">
              <UserIcon size={14} />
              <span className="post-author-name">{resolvedAuthor}</span>
            </span>
          )}
          <span className="post-id-pill">#{post.id}</span>
        </div>

        <h3 className="post-title">{post.title}</h3>
        <p className="post-body">{post.body}</p>
      </div>

      <div className="post-card-actions">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => onEdit(post)}
          aria-label={`Editar publicación: ${post.title}`}
        >
          <EditIcon size={14} />
          <span>Editar</span>
        </button>
        <button
          type="button"
          className="btn btn-danger-ghost btn-sm"
          onClick={() => onDelete(post)}
          aria-label={`Eliminar publicación: ${post.title}`}
        >
          <TrashIcon size={14} />
          <span>Eliminar</span>
        </button>
      </div>
    </article>
  );
}
