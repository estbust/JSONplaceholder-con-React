import { useEffect, useId, useRef, useState } from 'react';
import { useAppData } from '../hooks/useAppData.js';
import { validatePost } from '../utils/validators.js';
import { AlertCircleIcon, CloseIcon } from './Icons.jsx';

export function PostForm({ isOpen, initialPost = null, defaultUserId = '', onClose }) {
  const { users, createPost, updatePost, submitting } = useAppData();
  const isEditing = Boolean(initialPost);

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [userId, setUserId] = useState('');
  const [errors, setErrors] = useState({});

  const titleInputRef = useRef(null);
  const titleId = useId();
  const bodyId = useId();
  const userIdFieldId = useId();
  const headingId = useId();

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    if (initialPost) {
      setTitle(initialPost.title ?? '');
      setBody(initialPost.body ?? '');
      setUserId(String(initialPost.userId ?? ''));
    } else {
      const fallbackUserId =
        defaultUserId !== '' && defaultUserId !== null && defaultUserId !== undefined
          ? String(defaultUserId)
          : users[0]?.id !== undefined
            ? String(users[0].id)
            : '';
      setTitle('');
      setBody('');
      setUserId(fallbackUserId);
    }

    setErrors({});

    const timer = window.setTimeout(() => {
      titleInputRef.current?.focus();
    }, 30);

    return () => window.clearTimeout(timer);
  }, [isOpen, initialPost, defaultUserId, users]);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !submitting) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) {
    return null;
  }

  const handleFieldChange = (field, value, setter) => {
    setter(value);
    if (errors[field] || errors.form) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        delete next.form;
        return next;
      });
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const payload = { title, body, userId };
    const validation = validatePost(payload);

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    const result = isEditing
      ? await updatePost(initialPost.id, payload)
      : await createPost(payload);

    if (result.success) {
      onClose();
    } else if (result.errors) {
      setErrors(result.errors);
    }
  };

  const handleBackdropClick = (event) => {
    if (event.target === event.currentTarget && !submitting) {
      onClose();
    }
  };

  return (
    <div
      className="modal-backdrop"
      onClick={handleBackdropClick}
      role="presentation"
    >
      <div
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={headingId}
      >
        <div className="modal-header">
          <div>
            <h2 id={headingId} className="modal-title">
              {isEditing ? 'Editar publicación' : 'Nueva publicación'}
            </h2>
            <p className="modal-subtitle">
              {isEditing
                ? `Actualiza el contenido de la publicación #${initialPost.id}.`
                : 'Completa los campos para crear una nueva publicación.'}
            </p>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            disabled={submitting}
            aria-label="Cerrar formulario"
          >
            <CloseIcon size={17} />
          </button>
        </div>

        <form noValidate onSubmit={handleSubmit} className="form-stack">
          {errors.form && (
            <div className="alert-banner" role="alert" style={{ marginBottom: 0 }}>
              <div className="alert-banner-content">
                <AlertCircleIcon size={18} />
                <span>{errors.form}</span>
              </div>
            </div>
          )}

          <div className="form-field">
            <label htmlFor={userIdFieldId} className="form-label">
              Autor
              <span className="form-required" aria-hidden="true">*</span>
            </label>
            <select
              id={userIdFieldId}
              className="select"
              value={userId}
              onChange={(e) => handleFieldChange('userId', e.target.value, setUserId)}
              disabled={submitting || users.length === 0}
              aria-invalid={Boolean(errors.userId)}
              aria-describedby={errors.userId ? `${userIdFieldId}-error` : undefined}
            >
              <option value="">Selecciona un autor...</option>
              {users.map((user) => (
                <option key={user.id} value={String(user.id)}>
                  {user.name} (@{user.username})
                </option>
              ))}
            </select>
            {errors.userId && (
              <span id={`${userIdFieldId}-error`} className="field-error" role="alert">
                <AlertCircleIcon size={14} />
                {errors.userId}
              </span>
            )}
          </div>

          <div className="form-field">
            <label htmlFor={titleId} className="form-label">
              Título
              <span className="form-required" aria-hidden="true">*</span>
            </label>
            <input
              ref={titleInputRef}
              id={titleId}
              type="text"
              className="input"
              value={title}
              onChange={(e) => handleFieldChange('title', e.target.value, setTitle)}
              placeholder="Ej. Arquitectura limpia en aplicaciones React"
              disabled={submitting}
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? `${titleId}-error` : undefined}
            />
            {errors.title && (
              <span id={`${titleId}-error`} className="field-error" role="alert">
                <AlertCircleIcon size={14} />
                {errors.title}
              </span>
            )}
          </div>

          <div className="form-field">
            <label htmlFor={bodyId} className="form-label">
              Contenido
              <span className="form-required" aria-hidden="true">*</span>
            </label>
            <textarea
              id={bodyId}
              className="textarea"
              value={body}
              onChange={(e) => handleFieldChange('body', e.target.value, setBody)}
              placeholder="Escribe el cuerpo de la publicación..."
              disabled={submitting}
              aria-invalid={Boolean(errors.body)}
              aria-describedby={errors.body ? `${bodyId}-error` : undefined}
            />
            {errors.body && (
              <span id={`${bodyId}-error`} className="field-error" role="alert">
                <AlertCircleIcon size={14} />
                {errors.body}
              </span>
            )}
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting
                ? 'Guardando...'
                : isEditing
                  ? 'Guardar cambios'
                  : 'Crear publicación'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
