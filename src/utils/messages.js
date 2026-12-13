/**
 * Mensajes centralizados en español para feedback, validaciones, estados vacíos y errores.
 */
export const MESSAGES = {
  SUCCESS: {
    POST_CREATED: 'Publicación creada con éxito.',
    POST_UPDATED: 'Publicación actualizada con éxito.',
    POST_DELETED: 'Publicación eliminada con éxito.',
  },
  VALIDATION: {
    TITLE_REQUIRED: 'El título es obligatorio y no puede estar vacío.',
    BODY_REQUIRED: 'El contenido es obligatorio y no puede estar vacío.',
    USER_ID_REQUIRED: 'Debes seleccionar un autor válido.',
    FORM_INVALID: 'Por favor, corrige los errores del formulario antes de continuar.',
  },
  EMPTY: {
    NO_POSTS: 'No hay publicaciones disponibles.',
    NO_USERS: 'No hay usuarios disponibles.',
    NO_USER_POSTS: 'Este usuario no tiene publicaciones registradas.',
  },
  LOADING: {
    GENERAL: 'Cargando datos...',
    USERS: 'Cargando usuarios...',
    POSTS: 'Cargando publicaciones...',
    USER_POSTS: 'Cargando publicaciones del usuario...',
    SUBMITTING: 'Procesando solicitud...',
  },
  ERROR: {
    GENERIC: 'Ocurrió un error inesperado. Inténtalo nuevamente.',
    NETWORK: 'No se pudo conectar con el servidor. Verifica tu conexión a internet.',
    FETCH_USERS: 'No se pudieron cargar los usuarios.',
    FETCH_USER: 'No se pudo cargar la información del usuario.',
    FETCH_POSTS: 'No se pudieron cargar las publicaciones.',
    FETCH_USER_POSTS: 'No se pudieron cargar las publicaciones del usuario.',
    CREATE_POST: 'No se pudo crear la publicación.',
    UPDATE_POST: 'No se pudo actualizar la publicación.',
    DELETE_POST: 'No se pudo eliminar la publicación.',
    INVALID_USER_ID: 'El identificador del usuario no es válido.',
    INVALID_POST_ID: 'El identificador de la publicación no es válido.',
  },
};
