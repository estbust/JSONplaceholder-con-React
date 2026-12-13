import { MESSAGES } from '../utils/messages.js';
import { normalizePositiveInt, sanitizePostInput } from '../utils/validators.js';

const BASE_URL = 'https://jsonplaceholder.typicode.com';
const JSONPLACEHOLDER_MAX_PERSISTED_POST_ID = 100;

/**
 * Ejecuta una petición HTTP contra la API de JSONPlaceholder con manejo uniforme de errores.
 *
 * @param {string} endpoint
 * @param {RequestInit} [options={}]
 * @param {string} [errorMessage=MESSAGES.ERROR.GENERIC]
 * @returns {Promise<any>}
 */
async function request(endpoint, options = {}, errorMessage = MESSAGES.ERROR.GENERIC) {
  const url = `${BASE_URL}${endpoint}`;
  const headers = {
    ...(options.body ? { 'Content-Type': 'application/json; charset=UTF-8' } : {}),
    ...(options.headers || {}),
  };

  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
    });
  } catch {
    throw new Error(`${errorMessage} ${MESSAGES.ERROR.NETWORK}`);
  }

  if (!response.ok) {
    throw new Error(`${errorMessage} (Error HTTP ${response.status})`);
  }

  if (response.status === 204) {
    return null;
  }

  const text = await response.text();
  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    throw new Error(`${errorMessage} Respuesta inválida del servidor.`);
  }
}

/**
 * Obtiene la lista completa de usuarios.
 *
 * @returns {Promise<Array>}
 */
export async function getUsers() {
  return request('/users', { method: 'GET' }, MESSAGES.ERROR.FETCH_USERS);
}

/**
 * Obtiene el detalle de un usuario por su ID.
 *
 * @param {number|string} userId
 * @returns {Promise<Object>}
 */
export async function getUserById(userId) {
  const numericUserId = normalizePositiveInt(userId);
  if (Number.isNaN(numericUserId)) {
    throw new Error(MESSAGES.ERROR.INVALID_USER_ID);
  }

  return request(`/users/${numericUserId}`, { method: 'GET' }, MESSAGES.ERROR.FETCH_USER);
}

/**
 * Obtiene todas las publicaciones.
 *
 * @returns {Promise<Array>}
 */
export async function getPosts() {
  return request('/posts', { method: 'GET' }, MESSAGES.ERROR.FETCH_POSTS);
}

/**
 * Obtiene las publicaciones filtradas por autor.
 *
 * @param {number|string} userId
 * @returns {Promise<Array>}
 */
export async function getPostsByUser(userId) {
  const numericUserId = normalizePositiveInt(userId);
  if (Number.isNaN(numericUserId)) {
    throw new Error(MESSAGES.ERROR.INVALID_USER_ID);
  }

  return request(
    `/posts?userId=${encodeURIComponent(numericUserId)}`,
    { method: 'GET' },
    MESSAGES.ERROR.FETCH_USER_POSTS
  );
}

/**
 * Crea una nueva publicación en la API.
 *
 * @param {{ title: string, body: string, userId: number|string }} postData
 * @returns {Promise<{ id: number, title: string, body: string, userId: number }>}
 */
export async function createPost(postData) {
  const sanitized = sanitizePostInput(postData);

  return request(
    '/posts',
    {
      method: 'POST',
      body: JSON.stringify({
        title: sanitized.title,
        body: sanitized.body,
        userId: sanitized.userId,
      }),
    },
    MESSAGES.ERROR.CREATE_POST
  );
}

/**
 * Actualiza una publicación existente.
 * Para IDs locales (> 100), JSONPlaceholder devuelve HTTP 500 al hacer PUT,
 * por lo que se simula la actualización localmente de forma limpia.
 *
 * @param {number|string} id
 * @param {{ title: string, body: string, userId: number|string }} postData
 * @returns {Promise<{ id: number, title: string, body: string, userId: number }>}
 */
export async function updatePost(id, postData) {
  const numericId = normalizePositiveInt(id);
  if (Number.isNaN(numericId)) {
    throw new Error(MESSAGES.ERROR.INVALID_POST_ID);
  }

  const sanitized = sanitizePostInput(postData);
  const payload = {
    id: numericId,
    title: sanitized.title,
    body: sanitized.body,
    userId: sanitized.userId,
  };

  if (numericId > JSONPLACEHOLDER_MAX_PERSISTED_POST_ID) {
    return { ...payload };
  }

  return request(
    `/posts/${numericId}`,
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    },
    MESSAGES.ERROR.UPDATE_POST
  );
}

/**
 * Elimina una publicación por su ID.
 *
 * @param {number|string} id
 * @returns {Promise<{ id: number, deleted: boolean }>}
 */
export async function deletePost(id) {
  const numericId = normalizePositiveInt(id);
  if (Number.isNaN(numericId)) {
    throw new Error(MESSAGES.ERROR.INVALID_POST_ID);
  }

  await request(`/posts/${numericId}`, { method: 'DELETE' }, MESSAGES.ERROR.DELETE_POST);

  return {
    id: numericId,
    deleted: true,
  };
}
