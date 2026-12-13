import { PostsIcon } from './Icons.jsx';

export function EmptyState({ icon, title, description, action = null }) {
  return (
    <div className="card empty-state" role="status">
      <div className="empty-state-icon">{icon || <PostsIcon size={24} />}</div>
      <h2 className="empty-state-title">{title}</h2>
      {description && <p className="empty-state-description">{description}</p>}
      {action}
    </div>
  );
}
