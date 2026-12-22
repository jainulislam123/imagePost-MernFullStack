import { useEffect } from "react";
import { ExternalLink, Pencil, Trash2, X } from "lucide-react";

export default function PostLightbox({
  post,
  isOwner,
  disableEscape,
  onClose,
  onEdit,
  onDelete,
}) {
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape" && !disableEscape) onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, disableEscape]);

  if (!post) return null;
  const author =
    post.user && typeof post.user === "object" && post.user.username
      ? post.user.username
      : "Creator";

  return (
    <div
      className="modal-backdrop lightbox-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="lightbox-card" role="dialog" aria-modal="true" aria-label="Post preview">
        <div className="lightbox-image-wrap">
          <img src={post.image} alt={post.caption} />
          <button
            type="button"
            className="lightbox-close"
            onClick={onClose}
            aria-label="Close preview"
          >
            <X size={18} />
          </button>
        </div>
        <div className="lightbox-footer">
          <div className="lightbox-meta">
            <span className="post-author">{author}</span>
            <p>{post.caption}</p>
          </div>
          <div className="lightbox-actions">
            {isOwner && (
              <>
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  onClick={() => onEdit(post)}
                >
                  <Pencil size={14} />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  className="btn-danger-outline btn-sm"
                  onClick={() => onDelete(post)}
                >
                  <Trash2 size={14} />
                  <span>Delete</span>
                </button>
              </>
            )}
            <a
              href={post.image}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary btn-sm"
            >
              <ExternalLink size={14} />
              <span>Open original</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
