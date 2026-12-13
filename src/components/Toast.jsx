import { useEffect } from 'react';
import { useAppData } from '../hooks/useAppData.js';
import { AlertCircleIcon, CheckCircleIcon, CloseIcon, InfoIcon } from './Icons.jsx';

const AUTO_DISMISS_MS = 4500;

export function Toast() {
  const { feedback, clearFeedback } = useAppData();

  useEffect(() => {
    if (!feedback) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      clearFeedback();
    }, AUTO_DISMISS_MS);

    return () => window.clearTimeout(timer);
  }, [feedback, clearFeedback]);

  if (!feedback) {
    return null;
  }

  const type = feedback.type === 'error' || feedback.type === 'info' ? feedback.type : 'success';

  const Icon =
    type === 'error' ? AlertCircleIcon : type === 'info' ? InfoIcon : CheckCircleIcon;

  return (
    <div className="toast-region" aria-live="polite" aria-atomic="true">
      <div
        className={`toast toast-${type}`}
        role={type === 'error' ? 'alert' : 'status'}
      >
        <span className="toast-icon">
          <Icon size={19} />
        </span>
        <p className="toast-message">{feedback.message}</p>
        <button
          type="button"
          className="toast-close"
          onClick={clearFeedback}
          aria-label="Cerrar notificación"
        >
          <CloseIcon size={16} />
        </button>
      </div>
    </div>
  );
}
