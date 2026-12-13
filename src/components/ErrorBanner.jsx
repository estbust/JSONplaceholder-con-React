import { AlertCircleIcon, RefreshIcon } from './Icons.jsx';

export function ErrorBanner({ message, onRetry }) {
  if (!message) {
    return null;
  }

  return (
    <div className="alert-banner" role="alert">
      <div className="alert-banner-content">
        <AlertCircleIcon size={20} />
        <span>{message}</span>
      </div>
      {onRetry && (
        <button type="button" className="btn btn-secondary btn-sm" onClick={onRetry}>
          <RefreshIcon size={15} />
          Reintentar
        </button>
      )}
    </div>
  );
}
