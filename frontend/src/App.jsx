import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ImageOff, Loader2, Plus, RefreshCw } from "lucide-react";
import { api } from "./api/client.js";
import AuthView from "./components/AuthView.jsx";
import Navbar from "./components/Navbar.jsx";
import PostCard from "./components/PostCard.jsx";
import CreatePostModal from "./components/CreatePostModal.jsx";
import EditPostModal from "./components/EditPostModal.jsx";
import ConfirmDeleteModal from "./components/ConfirmDeleteModal.jsx";
import PostLightbox from "./components/PostLightbox.jsx";
import Toast from "./components/Toast.jsx";

function isPostOwner(post, user) {
  if (!post || !user) return false;
  const postUserId =
    post.user && typeof post.user === "object" ? post.user._id : post.user;
  return String(postUserId) === String(user.id || user._id);
}

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [posts, setPosts] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(false);
  const [postsError, setPostsError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [deletingPost, setDeletingPost] = useState(null);
  const [previewPost, setPreviewPost] = useState(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, type = "success") => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, type });
    toastTimerRef.current = setTimeout(() => setToast(null), 3500);
  }, []);

  const fetchPosts = useCallback(async () => {
    setLoadingPosts(true);
    setPostsError("");
    try {
      const data = await api.getAllPosts();
      setPosts(Array.isArray(data.posts) ? data.posts : []);
    } catch (err) {
      if (err.status === 401) {
        setUser(null);
        setPosts([]);
        return;
      }
      setPostsError(err.message || "Could not load posts.");
    } finally {
      setLoadingPosts(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function hydrateSession() {
      try {
        const data = await api.getMe();
        if (active && data?.user) {
          setUser(data.user);
        }
      } catch {
        // Not logged in or server unreachable; show auth screen cleanly.
      } finally {
        if (active) setCheckingSession(false);
      }
    }
    hydrateSession();
    return () => {
      active = false;
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (user) {
      fetchPosts();
    }
  }, [user, fetchPosts]);

  function handleAuthSuccess(loggedInUser, message) {
    setUser(loggedInUser);
    showToast(message || `Welcome, ${loggedInUser.username}!`);
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await api.logout();
      setUser(null);
      setPosts([]);
      setSearchQuery("");
      showToast("Logged out successfully.");
    } catch (err) {
      showToast(err.message || "Failed to log out.", "error");
    } finally {
      setLoggingOut(false);
    }
  }

  function handlePostCreated(newPost, message) {
    if (newPost) {
      setPosts((prev) => [newPost, ...prev]);
    } else {
      fetchPosts();
    }
    setShowCreateModal(false);
    showToast(message || "Post published!");
  }

  function handlePostUpdated(updatedPost, message) {
    if (updatedPost) {
      setPosts((prev) =>
        prev.map((p) => (p._id === updatedPost._id ? updatedPost : p)),
      );
      setPreviewPost((prev) =>
        prev && prev._id === updatedPost._id ? updatedPost : prev,
      );
    }
    setEditingPost(null);
    showToast(message || "Post updated!");
  }

  function handlePostDeleted(deletedId, message) {
    setPosts((prev) => prev.filter((p) => p._id !== deletedId));
    setPreviewPost((prev) => (prev && prev._id === deletedId ? null : prev));
    setDeletingPost(null);
    showToast(message || "Post deleted!");
  }

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return posts;
    return posts.filter((post) => {
      const caption = (post.caption || "").toLowerCase();
      const author =
        post.user && typeof post.user === "object"
          ? (post.user.username || "").toLowerCase()
          : "";
      return caption.includes(q) || author.includes(q);
    });
  }, [posts, searchQuery]);

  if (checkingSession) {
    return (
      <div className="splash-loader">
        <Loader2 size={28} className="spin" />
        <span>Loading ImagePost...</span>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <AuthView onAuthSuccess={handleAuthSuccess} />
        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </>
    );
  }

  return (
    <div className="app-shell">
      <Navbar
        user={user}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenCreate={() => setShowCreateModal(true)}
        onLogout={handleLogout}
        loggingOut={loggingOut}
      />

      <main className="main-container">
        <section className="feed-header">
          <div>
            <h1>Community Feed</h1>
            <p>
              {posts.length} {posts.length === 1 ? "post" : "posts"} shared
              {searchQuery.trim()
                ? ` · showing ${filteredPosts.length} matching "${searchQuery.trim()}"`
                : ""}
            </p>
          </div>

          <button
            type="button"
            className="btn-secondary btn-sm"
            onClick={fetchPosts}
            disabled={loadingPosts}
          >
            <RefreshCw size={14} className={loadingPosts ? "spin" : ""} />
            <span>Refresh</span>
          </button>
        </section>

        {postsError && (
          <div className="alert-error feed-alert" role="alert">
            <span>{postsError}</span>
            <button type="button" className="text-link" onClick={fetchPosts}>
              Retry
            </button>
          </div>
        )}

        {loadingPosts && posts.length === 0 ? (
          <div className="posts-grid">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="post-skeleton">
                <div className="skeleton-img" />
                <div className="skeleton-body">
                  <div className="skeleton-line short" />
                  <div className="skeleton-line" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <ImageOff size={28} />
            </div>
            <h2>{searchQuery.trim() ? "No matching posts" : "No posts yet"}</h2>
            <p>
              {searchQuery.trim()
                ? "Try a different keyword or clear the search filter."
                : "Share your first image with a caption to kick off the feed."}
            </p>
            {searchQuery.trim() ? (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setSearchQuery("")}
              >
                Clear search
              </button>
            ) : (
              <button
                type="button"
                className="btn-primary"
                onClick={() => setShowCreateModal(true)}
              >
                <Plus size={16} />
                <span>Create first post</span>
              </button>
            )}
          </div>
        ) : (
          <div className="posts-grid">
            {filteredPosts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                isOwner={isPostOwner(post, user)}
                onPreview={setPreviewPost}
                onEdit={(p) => setEditingPost(p)}
                onDelete={(p) => setDeletingPost(p)}
              />
            ))}
          </div>
        )}
      </main>

      {showCreateModal && (
        <CreatePostModal
          onClose={() => setShowCreateModal(false)}
          onPostCreated={handlePostCreated}
        />
      )}

      {editingPost && (
        <EditPostModal
          post={editingPost}
          onClose={() => setEditingPost(null)}
          onPostUpdated={handlePostUpdated}
        />
      )}

      {deletingPost && (
        <ConfirmDeleteModal
          post={deletingPost}
          onClose={() => setDeletingPost(null)}
          onPostDeleted={handlePostDeleted}
        />
      )}

      <PostLightbox
        post={previewPost}
        isOwner={isPostOwner(previewPost, user)}
        disableEscape={Boolean(editingPost || deletingPost)}
        onClose={() => setPreviewPost(null)}
        onEdit={(p) => setEditingPost(p)}
        onDelete={(p) => setDeletingPost(p)}
      />
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
