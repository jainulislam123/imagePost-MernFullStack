import { useEffect, useState } from "react";
import { Loader2, Trash2, X } from "lucide-react";
import { api } from "../api/client.js";

export default function ConfirmDeleteModal({ post, onClose, onPostDeleted }) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape" && !deleting) onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, deleting]);

  async function handleConfirm() {
    setError("");
    setDeleting(true);
    try {
      const data = await api.deletePost(post._id);
      onPostDeleted(post._id, data.message);
    } catch (err) {
      setError(err.message || "Failed to delete post.");
      setDeleting(false);
    }
  }

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget && !deleting) onClose();
      }}
    >
      <div
        className="modal-card modal-card-sm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-post-title"
      >
        <div className="modal-header">
          <div>
            <h2 id="delete-post-title">Delete post?</h2>
            <p>This action permanently removes the image and caption.</p>
          </div>
          <button
            type="button"
            className="btn-ghost-icon"
            onClick={onClose}
            disabled={deleting}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-form">
          {error && (
            <div className="alert-error" role="alert">
              {error}
            </div>
          )}

          <div className="delete-preview">
            <img src={post.image} alt={post.caption} />
            <p>{post.caption}</p>
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={onClose}
              disabled={deleting}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn-danger"
              onClick={handleConfirm}
              disabled={deleting}
            >
              {deleting ? (
                <>
                  <Loader2 size={16} className="spin" />
                  <span>Deleting...</span>
                </>
              ) : (
                <>
                  <Trash2 size={16} />
                  <span>Delete post</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
