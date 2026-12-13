export function LoadingSkeleton({ label, count = 6, variant = 'posts' }) {
  const items = Array.from({ length: count }, (_, idx) => idx);
  const gridClass = variant === 'users' ? 'users-grid' : 'posts-grid';

  return (
    <div aria-busy="true" aria-live="polite">
      {label && (
        <div className="loading-label">
          <span className="spinner" aria-hidden="true" />
          <span>{label}</span>
        </div>
      )}

      <div className={gridClass}>
        {items.map((idx) => (
          <div key={idx} className="card post-card">
            <div className="skeleton skeleton-line skeleton-short" />
            <div className="skeleton skeleton-title" />
            <div className="skeleton skeleton-line" />
            <div className="skeleton skeleton-line" />
          </div>
        ))}
      </div>
    </div>
  );
}
