import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ConfirmModal } from '../components/ConfirmModal.jsx';
import { EmptyState } from '../components/EmptyState.jsx';
import { ErrorBanner } from '../components/ErrorBanner.jsx';
import { ArrowLeftIcon, PlusIcon, PostsIcon, UsersIcon } from '../components/Icons.jsx';
import { LoadingSkeleton } from '../components/LoadingSkeleton.jsx';
import { PostCard } from '../components/PostCard.jsx';
import { PostForm } from '../components/PostForm.jsx';
import { useAppData } from '../hooks/useAppData.js';
import { MESSAGES } from '../utils/messages.js';

function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'US';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function UserDetailPage() {
  const { userId } = useParams();
  const {
    posts,
    loadingUsers,
    loadingPosts,
    submitting,
    error,
    getUserById,
    getPostsByUserId,
    fetchUserPosts,
    deletePost,
    refreshData,
  } = useAppData();

  const [fetchedPosts, setFetchedPosts] = useState([]);
  const [loadingUserPosts, setLoadingUserPosts] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [postToDelete, setPostToDelete] = useState(null);

  const numericUserId = Number(userId);
  const isValidUserId = Number.isInteger(numericUserId) && numericUserId > 0;
  const user = isValidUserId ? getUserById(numericUserId) : null;

  useEffect(() => {
    let active = true;

    if (!isValidUserId) {
      setFetchedPosts([]);
      setLoadingUserPosts(false);
      return undefined;
    }

    setLoadingUserPosts(true);

    fetchUserPosts(numericUserId).then((result) => {
      if (active) {
        setFetchedPosts(Array.isArray(result) ? result : []);
        setLoadingUserPosts(false);
      }
    });

    return () => {
      active = false;
    };
  }, [numericUserId, isValidUserId, fetchUserPosts]);

  // Sincroniza inmediatamente con las mutaciones del contexto (crear, editar, eliminar)
  const userPosts = useMemo(() => {
    if (!isValidUserId) {
      return [];
    }

    if (!loadingPosts && (posts.length > 0 || !error)) {
      return getPostsByUserId(numericUserId);
    }

    return fetchedPosts;
  }, [
    isValidUserId,
    loadingPosts,
    posts,
    error,
    getPostsByUserId,
    numericUserId,
    fetchedPosts,
  ]);

  const handleOpenCreate = () => {
    setEditingPost(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (post) => {
    setEditingPost(post);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingPost(null);
  };

  const handleConfirmDelete = async () => {
    if (!postToDelete) return;
    const result = await deletePost(postToDelete.id);
    if (result.success) {
      setPostToDelete(null);
    }
  };

  if (!isValidUserId) {
    return (
      <div>
        <div className="breadcrumb-bar">
          <Link to="/users" className="btn btn-secondary btn-sm">
            <ArrowLeftIcon size={15} />
            <span>Volver a Usuarios</span>
          </Link>
        </div>
        <EmptyState
          icon={<UsersIcon size={24} />}
          title={MESSAGES.ERROR.INVALID_USER_ID}
          description="El identificador proporcionado en la ruta no corresponde a un usuario válido."
          action={
            <Link to="/users" className="btn btn-primary">
              Volver al directorio de usuarios
            </Link>
          }
        />
      </div>
    );
  }

  if (loadingUsers) {
    return (
      <div>
        <div className="breadcrumb-bar">
          <Link to="/users" className="btn btn-secondary btn-sm">
            <ArrowLeftIcon size={15} />
            <span>Volver a Usuarios</span>
          </Link>
        </div>
        <LoadingSkeleton label={MESSAGES.LOADING.USER_POSTS} count={4} variant="posts" />
      </div>
    );
  }

  if (!user) {
    return (
      <div>
        <div className="breadcrumb-bar">
          <Link to="/users" className="btn btn-secondary btn-sm">
            <ArrowLeftIcon size={15} />
            <span>Volver a Usuarios</span>
          </Link>
        </div>
        <ErrorBanner message={error} onRetry={refreshData} />
        <EmptyState
          icon={<UsersIcon size={24} />}
          title="Usuario no encontrado"
          description={`No existe un perfil registrado con el identificador #${userId}.`}
          action={
            <Link to="/users" className="btn btn-primary">
              Explorar usuarios
            </Link>
          }
        />
      </div>
    );
  }

  const isLoadingList = loadingUserPosts && loadingPosts;

  return (
    <div>
      <div className="breadcrumb-bar">
        <Link to="/users" className="btn btn-secondary btn-sm">
          <ArrowLeftIcon size={15} />
          <span>Volver a Usuarios</span>
        </Link>
      </div>

      <ErrorBanner message={error} onRetry={refreshData} />

      <section className="card user-detail-banner" aria-label="Información del usuario">
        <div className="user-detail-top">
          <div className="user-detail-profile">
            <div className="avatar avatar-lg" aria-hidden="true">
              {getInitials(user.name)}
            </div>
            <div>
              <h1 className="user-detail-name">{user.name}</h1>
              {user.username && <p className="user-detail-handle">@{user.username}</p>}
            </div>
          </div>

          <button type="button" className="btn btn-primary" onClick={handleOpenCreate}>
            <PlusIcon size={17} />
            <span>Nueva publicación</span>
          </button>
        </div>

        <div className="user-detail-info-grid">
          <div className="info-cell">
            <span className="info-cell-label">Correo electrónico</span>
            <span className="info-cell-value">{user.email}</span>
          </div>
          <div className="info-cell">
            <span className="info-cell-label">Empresa</span>
            <span className="info-cell-value">{user.company?.name || 'No registrada'}</span>
          </div>
          {user.website && (
            <div className="info-cell">
              <span className="info-cell-label">Sitio web</span>
              <span className="info-cell-value">{user.website}</span>
            </div>
          )}
          {user.address?.city && (
            <div className="info-cell">
              <span className="info-cell-label">Ciudad</span>
              <span className="info-cell-value">{user.address.city}</span>
            </div>
          )}
        </div>
      </section>

      <div className="section-subbar">
        <h2 className="section-title">
          <span>Publicaciones del autor</span>
          {!isLoadingList && (
            <span className="badge badge-accent">{userPosts.length}</span>
          )}
        </h2>
      </div>

      {isLoadingList ? (
        <LoadingSkeleton label={MESSAGES.LOADING.USER_POSTS} count={4} variant="posts" />
      ) : userPosts.length === 0 ? (
        <EmptyState
          icon={<PostsIcon size={24} />}
          title={MESSAGES.EMPTY.NO_USER_POSTS}
          description="Puedes crear una nueva publicación asociada a este usuario o volver al directorio."
          action={
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', justifyContent: 'center' }}>
              <button type="button" className="btn btn-primary" onClick={handleOpenCreate}>
                <PlusIcon size={17} />
                <span>Crear publicación</span>
              </button>
              <Link to="/users" className="btn btn-secondary">
                Volver a Usuarios
              </Link>
            </div>
          }
        />
      ) : (
        <section className="posts-grid" aria-label={`Publicaciones de ${user.name}`}>
          {userPosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              authorName={user.name}
              showAuthorLink={false}
              onEdit={handleOpenEdit}
              onDelete={setPostToDelete}
            />
          ))}
        </section>
      )}

      <PostForm
        isOpen={isFormOpen}
        initialPost={editingPost}
        defaultUserId={user.id}
        onClose={handleCloseForm}
      />

      <ConfirmModal
        isOpen={Boolean(postToDelete)}
        title="¿Eliminar publicación?"
        message="Esta publicación se eliminará de la lista de este usuario. ¿Deseas continuar?"
        itemTitle={postToDelete?.title}
        confirmLabel="Eliminar publicación"
        submitting={submitting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setPostToDelete(null)}
      />
    </div>
  );
}
