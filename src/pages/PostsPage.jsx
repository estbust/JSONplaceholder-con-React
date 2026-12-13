import { useMemo, useState } from 'react';
import { ConfirmModal } from '../components/ConfirmModal.jsx';
import { EmptyState } from '../components/EmptyState.jsx';
import { ErrorBanner } from '../components/ErrorBanner.jsx';
import { CloseIcon, PlusIcon, PostsIcon, SearchIcon } from '../components/Icons.jsx';
import { LoadingSkeleton } from '../components/LoadingSkeleton.jsx';
import { PostCard } from '../components/PostCard.jsx';
import { PostForm } from '../components/PostForm.jsx';
import { useAppData } from '../hooks/useAppData.js';
import { MESSAGES } from '../utils/messages.js';

export function PostsPage() {
  const {
    users,
    posts,
    loadingPosts,
    submitting,
    error,
    getUserById,
    deletePost,
    refreshData,
  } = useAppData();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAuthorId, setSelectedAuthorId] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [postToDelete, setPostToDelete] = useState(null);

  const filteredPosts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return posts.filter((post) => {
      if (selectedAuthorId && Number(post.userId) !== Number(selectedAuthorId)) {
        return false;
      }

      if (!query) {
        return true;
      }

      const title = (post.title || '').toLowerCase();
      const body = (post.body || '').toLowerCase();
      const author = (getUserById(post.userId)?.name || '').toLowerCase();

      return title.includes(query) || body.includes(query) || author.includes(query);
    });
  }, [posts, searchQuery, selectedAuthorId, getUserById]);

  const hasActiveFilters = Boolean(searchQuery.trim() || selectedAuthorId);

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

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedAuthorId('');
  };

  return (
    <div>
      <header className="page-header">
        <div className="page-title-group">
          <span className="page-eyebrow">Gestión Editorial</span>
          <h1 className="page-title">Publicaciones</h1>
          <p className="page-description">
            Explora, filtra, crea, edita o elimina publicaciones del catálogo general.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          {!loadingPosts && (
            <span className="badge badge-accent">
              {filteredPosts.length}{' '}
              {filteredPosts.length === 1 ? 'publicación' : 'publicaciones'}
            </span>
          )}
          <button type="button" className="btn btn-primary" onClick={handleOpenCreate}>
            <PlusIcon size={17} />
            <span>Nueva publicación</span>
          </button>
        </div>
      </header>

      <ErrorBanner message={error} onRetry={refreshData} />

      <div className="toolbar">
        <div className="search-field">
          <span className="search-icon">
            <SearchIcon size={17} />
          </span>
          <input
            type="search"
            className="input search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por título, contenido o autor..."
            aria-label="Buscar publicaciones por título, contenido o autor"
          />
          {searchQuery && (
            <button
              type="button"
              className="clear-input-btn"
              onClick={() => setSearchQuery('')}
              aria-label="Limpiar texto de búsqueda"
            >
              <CloseIcon size={14} />
            </button>
          )}
        </div>

        <div className="select-filter">
          <select
            className="select"
            value={selectedAuthorId}
            onChange={(e) => setSelectedAuthorId(e.target.value)}
            aria-label="Filtrar publicaciones por autor"
          >
            <option value="">Todos los autores</option>
            {users.map((user) => (
              <option key={user.id} value={String(user.id)}>
                {user.name}
              </option>
            ))}
          </select>
        </div>

        {hasActiveFilters && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={resetFilters}>
            Limpiar filtros
          </button>
        )}
      </div>

      {loadingPosts ? (
        <LoadingSkeleton label={MESSAGES.LOADING.POSTS} count={6} variant="posts" />
      ) : posts.length === 0 ? (
        <EmptyState
          icon={<PostsIcon size={24} />}
          title={MESSAGES.EMPTY.NO_POSTS}
          description="Crea la primera publicación usando el botón superior."
          action={
            <button type="button" className="btn btn-primary" onClick={handleOpenCreate}>
              <PlusIcon size={17} />
              <span>Crear publicación</span>
            </button>
          }
        />
      ) : filteredPosts.length === 0 ? (
        <EmptyState
          icon={<SearchIcon size={24} />}
          title="No hay resultados con los filtros actuales"
          description="Prueba ajustando la búsqueda o seleccionando otro autor."
          action={
            <button type="button" className="btn btn-secondary" onClick={resetFilters}>
              Restablecer filtros
            </button>
          }
        />
      ) : (
        <section className="posts-grid" aria-label="Listado de publicaciones">
          {filteredPosts.map((post) => {
            const author = getUserById(post.userId);
            return (
              <PostCard
                key={post.id}
                post={post}
                authorName={author?.name}
                onEdit={handleOpenEdit}
                onDelete={setPostToDelete}
              />
            );
          })}
        </section>
      )}

      <PostForm
        isOpen={isFormOpen}
        initialPost={editingPost}
        onClose={handleCloseForm}
      />

      <ConfirmModal
        isOpen={Boolean(postToDelete)}
        title="¿Eliminar publicación?"
        message="Esta acción quitará la publicación de forma inmediata. ¿Deseas continuar?"
        itemTitle={postToDelete?.title}
        confirmLabel="Eliminar publicación"
        submitting={submitting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setPostToDelete(null)}
      />
    </div>
  );
}
