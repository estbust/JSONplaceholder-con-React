import { useEffect, useId, useRef } from 'react';
import { CloseIcon, TrashIcon } from './Icons.jsx';

export function ConfirmModal({
  isOpen,
  title = '¿Eliminar publicación?',
  message,
  itemTitle,
  confirmLabel = 'Eliminar',
  submitting = false,
  onConfirm,
  onCancel,
}) {
  const cancelBtnRef = useRef(null);
  const headingId = useId();

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      cancelBtnRef.current?.focus();
    }, 30);

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !submitting) {
        onCancel();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, submitting, onCancel]);

  if (!isOpen) {
    return null;
  }

  const handleBackdropClick = (event) => {
    if (event.target === event.currentTarget && !submitting) {
      onCancel();
    }
  };

  return (
    <div className="modal-backdrop" onClick={handleBackdropClick} role="presentation">
      <div
        className="modal-panel modal-panel-sm"
        role="dialog"
        aria-modal="true"
        aria-labelledby={headingId}
      >
        <div className="modal-header">
          <div>
            <h2 id={headingId} className="modal-title">
              {title}
            </h2>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onCancel}
            disabled={submitting}
            aria-label="Cerrar confirmación"
          >
            <CloseIcon size={17} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem' }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem' }}>
            {message || 'Esta acción eliminará la publicación de la lista actual.'}
          </p>
          {itemTitle && (
            <div
              style={{
                padding: '0.75rem 0.9rem',
                borderRadius: '0.65rem',
                backgroundColor: 'var(--bg-surface-subtle)',
                border: '1px solid var(--border-subtle)',
                fontSize: '0.9rem',
                fontWeight: 600,
                color: 'var(--text-primary)',
                overflowWrap: 'anywhere',
              }}
            >
              “{itemTitle}”
            </div>
          )}
        </div>

        <div className="modal-actions">
          <button
            ref={cancelBtnRef}
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={submitting}
          >
            Cancelar
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={onConfirm}
            disabled={submitting}
          >
            <TrashIcon size={15} />
            <span>{submitting ? 'Eliminando...' : confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
