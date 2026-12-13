import { MESSAGES } from './messages.js';

/**
 * Normaliza un identificador numérico de usuario/publicación.
 * Devuelve NaN si el valor no representa un número válido.
 *
 * @param {unknown} value
 * @returns {number}
 */
export function normalizePositiveInt(value) {
  if (
    value === null ||
    value === undefined ||
    typeof value === 'boolean' ||
    (typeof value === 'string' && value.trim() === '')
  ) {
    return Number.NaN;
  }

  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : Number.NaN;
}

/**
 * Limpia y normaliza los campos de una publicación antes de enviarla o almacenarla.
 *
 * @param {{ title?: unknown, body?: unknown, userId?: unknown }} [input={}]
 * @returns {{ title: string, body: string, userId: number }}
 */
export function sanitizePostInput(input = {}) {
  const safeInput = input && typeof input === 'object' ? input : {};

  const title = typeof safeInput.title === 'string' ? safeInput.title.trim() : '';
  const body = typeof safeInput.body === 'string' ? safeInput.body.trim() : '';

  const rawUserId = safeInput.userId;
  const userId =
    rawUserId === '' || rawUserId === null || rawUserId === undefined || typeof rawUserId === 'boolean'
      ? Number.NaN
      : Number(rawUserId);

  return {
    title,
    body,
    userId,
  };
}

/**
 * Valida los datos de creación o edición de una publicación.
 *
 * @param {{ title?: unknown, body?: unknown, userId?: unknown }} [postData={}]
 * @returns {{ isValid: boolean, errors: { title?: string, body?: string, userId?: string } }}
 */
export function validatePost(postData = {}) {
  const sanitized = sanitizePostInput(postData);
  const errors = {};

  if (!sanitized.title) {
    errors.title = MESSAGES.VALIDATION.TITLE_REQUIRED;
  }

  if (!sanitized.body) {
    errors.body = MESSAGES.VALIDATION.BODY_REQUIRED;
  }

  if (!Number.isInteger(sanitized.userId) || sanitized.userId <= 0) {
    errors.userId = MESSAGES.VALIDATION.USER_ID_REQUIRED;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
