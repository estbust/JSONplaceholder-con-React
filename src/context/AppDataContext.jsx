import { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  createPost as apiCreatePost,
  deletePost as apiDeletePost,
  getPosts as apiGetPosts,
  getPostsByUser as apiGetPostsByUser,
  getUsers as apiGetUsers,
  updatePost as apiUpdatePost,
} from '../services/api.js';
import { MESSAGES } from '../utils/messages.js';
import { normalizePositiveInt, sanitizePostInput, validatePost } from '../utils/validators.js';

export const AppDataContext = createContext(null);

/**
 * Proveedor global de estado y operaciones CRUD sobre usuarios y publicaciones.
 */
export function AppDataProvider({ children }) {
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const isMountedRef = useRef(true);
  const postsRef = useRef([]);
  const localMutationsRef = useRef({
    created: [],
    updated: new Map(),
    deleted: new Set(),
  });

  useEffect(() => {
    postsRef.current = posts;
  }, [posts]);

  const clearFeedback = useCallback(() => {
    setFeedback(null);
  }, []);

  const refreshData = useCallback(async () => {
    setLoadingUsers(true);
    setLoadingPosts(true);
    setError(null);

    localMutationsRef.current = {
      created: [],
      updated: new Map(),
      deleted: new Set(),
    };

    const [usersResult, postsResult] = await Promise.allSettled([apiGetUsers(), apiGetPosts()]);

    if (!isMountedRef.current) {
      return { success: false };
    }

    const errors = [];

    if (usersResult.status === 'fulfilled') {
      setUsers(Array.isArray(usersResult.value) ? usersResult.value : []);
    } else {
      errors.push(usersResult.reason?.message || MESSAGES.ERROR.FETCH_USERS);
    }
    setLoadingUsers(false);

    if (postsResult.status === 'fulfilled') {
      setPosts(Array.isArray(postsResult.value) ? postsResult.value : []);
    } else {
      errors.push(postsResult.reason?.message || MESSAGES.ERROR.FETCH_POSTS);
    }
    setLoadingPosts(false);

    if (errors.length > 0) {
      setError(errors.join(' '));
      return { success: false, error: errors.join(' ') };
    }

    return { success: true };
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    refreshData();

    return () => {
      isMountedRef.current = false;
    };
  }, [refreshData]);

  const createPost = useCallback(async (postInput) => {
    const validation = validatePost(postInput);
    if (!validation.isValid) {
      setFeedback({
        type: 'error',
        message: MESSAGES.VALIDATION.FORM_INVALID,
      });
      return {
        success: false,
        data: null,
        errors: validation.errors,
      };
    }

    const sanitized = sanitizePostInput(postInput);
    setSubmitting(true);
    setError(null);

    try {
      const createdFromApi = await apiCreatePost(sanitized);

      const maxExistingId = postsRef.current.reduce(
        (maxId, post) => Math.max(maxId, Number(post.id) || 0),
        100
      );
      const uniqueId = maxExistingId + 1;

      const newPost = {
        id: uniqueId,
        title: createdFromApi?.title ?? sanitized.title,
        body: createdFromApi?.body ?? sanitized.body,
        userId: Number(createdFromApi?.userId ?? sanitized.userId),
      };

      localMutationsRef.current.created = [newPost, ...localMutationsRef.current.created];

      setPosts((prevPosts) => [newPost, ...prevPosts]);
      setFeedback({
        type: 'success',
        message: MESSAGES.SUCCESS.POST_CREATED,
      });

      return {
        success: true,
        data: newPost,
        errors: {},
      };
    } catch (err) {
      const message = err?.message || MESSAGES.ERROR.CREATE_POST;
      setError(message);
      setFeedback({
        type: 'error',
        message,
      });
      return {
        success: false,
        data: null,
        errors: { form: message },
      };
    } finally {
      if (isMountedRef.current) {
        setSubmitting(false);
      }
    }
  }, []);

  const updatePost = useCallback(async (id, postInput) => {
    const numericId = normalizePositiveInt(id);
    if (Number.isNaN(numericId)) {
      setFeedback({
        type: 'error',
        message: MESSAGES.ERROR.INVALID_POST_ID,
      });
      return {
        success: false,
        data: null,
        errors: { form: MESSAGES.ERROR.INVALID_POST_ID },
      };
    }

    const validation = validatePost(postInput);
    if (!validation.isValid) {
      setFeedback({
        type: 'error',
        message: MESSAGES.VALIDATION.FORM_INVALID,
      });
      return {
        success: false,
        data: null,
        errors: validation.errors,
      };
    }

    const sanitized = sanitizePostInput(postInput);
    setSubmitting(true);
    setError(null);

    try {
      const updatedFromApi = await apiUpdatePost(numericId, sanitized);

      const updatedPost = {
        id: numericId,
        title: updatedFromApi?.title ?? sanitized.title,
        body: updatedFromApi?.body ?? sanitized.body,
        userId: Number(updatedFromApi?.userId ?? sanitized.userId),
      };

      localMutationsRef.current.updated.set(numericId, updatedPost);
      localMutationsRef.current.created = localMutationsRef.current.created.map((post) =>
        Number(post.id) === numericId ? updatedPost : post
      );

      setPosts((prevPosts) =>
        prevPosts.map((post) => (Number(post.id) === numericId ? { ...post, ...updatedPost } : post))
      );
      setFeedback({
        type: 'success',
        message: MESSAGES.SUCCESS.POST_UPDATED,
      });

      return {
        success: true,
        data: updatedPost,
        errors: {},
      };
    } catch (err) {
      const message = err?.message || MESSAGES.ERROR.UPDATE_POST;
      setError(message);
      setFeedback({
        type: 'error',
        message,
      });
      return {
        success: false,
        data: null,
        errors: { form: message },
      };
    } finally {
      if (isMountedRef.current) {
        setSubmitting(false);
      }
    }
  }, []);

  const deletePost = useCallback(async (id) => {
    const numericId = normalizePositiveInt(id);
    if (Number.isNaN(numericId)) {
      setFeedback({
        type: 'error',
        message: MESSAGES.ERROR.INVALID_POST_ID,
      });
      return { success: false };
    }

    setSubmitting(true);
    setError(null);

    try {
      await apiDeletePost(numericId);

      localMutationsRef.current.deleted.add(numericId);
      localMutationsRef.current.updated.delete(numericId);
      localMutationsRef.current.created = localMutationsRef.current.created.filter(
        (post) => Number(post.id) !== numericId
      );

      setPosts((prevPosts) => prevPosts.filter((post) => Number(post.id) !== numericId));
      setFeedback({
        type: 'success',
        message: MESSAGES.SUCCESS.POST_DELETED,
      });

      return { success: true };
    } catch (err) {
      const message = err?.message || MESSAGES.ERROR.DELETE_POST;
      setError(message);
      setFeedback({
        type: 'error',
        message,
      });
      return { success: false };
    } finally {
      if (isMountedRef.current) {
        setSubmitting(false);
      }
    }
  }, []);

  const getUserById = useCallback(
    (userId) => {
      const numericUserId = normalizePositiveInt(userId);
      if (Number.isNaN(numericUserId)) {
        return null;
      }

      return users.find((user) => Number(user.id) === numericUserId) ?? null;
    },
    [users]
  );

  const getPostsByUserId = useCallback(
    (userId) => {
      const numericUserId = normalizePositiveInt(userId);
      if (Number.isNaN(numericUserId)) {
        return [];
      }

      return posts.filter((post) => Number(post.userId) === numericUserId);
    },
    [posts]
  );

  const fetchUserPosts = useCallback(async (userId) => {
    const numericUserId = normalizePositiveInt(userId);
    if (Number.isNaN(numericUserId)) {
      return [];
    }

    try {
      const apiPosts = await apiGetPostsByUser(numericUserId);
      const { created, updated, deleted } = localMutationsRef.current;

      const safeApiPosts = Array.isArray(apiPosts) ? apiPosts : [];
      const seenIds = new Set();
      const mergedPosts = [];

      // 1. Publicaciones creadas localmente que pertenecen a este usuario
      for (const localPost of created) {
        const postId = Number(localPost.id);
        if (!deleted.has(postId) && Number(localPost.userId) === numericUserId && !seenIds.has(postId)) {
          mergedPosts.push(localPost);
          seenIds.add(postId);
        }
      }

      // 2. Publicaciones actualizadas localmente que ahora pertenecen a este usuario
      for (const updatedPost of updated.values()) {
        const postId = Number(updatedPost.id);
        if (!deleted.has(postId) && Number(updatedPost.userId) === numericUserId && !seenIds.has(postId)) {
          mergedPosts.push(updatedPost);
          seenIds.add(postId);
        }
      }

      // 3. Publicaciones de la API respetando eliminaciones y reasignaciones locales
      for (const apiPost of safeApiPosts) {
        const postId = Number(apiPost.id);
        if (deleted.has(postId) || seenIds.has(postId)) {
          continue;
        }

        const localOverride = updated.get(postId);
        if (localOverride) {
          if (Number(localOverride.userId) === numericUserId) {
            mergedPosts.push(localOverride);
            seenIds.add(postId);
          }
          continue;
        }

        mergedPosts.push(apiPost);
        seenIds.add(postId);
      }

      return mergedPosts;
    } catch (err) {
      const message = err?.message || MESSAGES.ERROR.FETCH_USER_POSTS;
      if (isMountedRef.current) {
        setError(message);
      }
      return postsRef.current.filter((post) => Number(post.userId) === numericUserId);
    }
  }, []);

  const value = useMemo(
    () => ({
      users,
      posts,
      loadingUsers,
      loadingPosts,
      submitting,
      error,
      feedback,
      createPost,
      updatePost,
      deletePost,
      getUserById,
      getPostsByUserId,
      fetchUserPosts,
      clearFeedback,
      refreshData,
    }),
    [
      users,
      posts,
      loadingUsers,
      loadingPosts,
      submitting,
      error,
      feedback,
      createPost,
      updatePost,
      deletePost,
      getUserById,
      getPostsByUserId,
      fetchUserPosts,
      clearFeedback,
      refreshData,
    ]
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}
