import { Maximize2, Pencil, Trash2 } from "lucide-react";

function getAuthorName(post) {
  if (post.user && typeof post.user === "object" && post.user.username) {
    return post.user.username;
  }
  return "Creator";
}

function getAvatarTone(name) {
  const tones = [
    ["#eef2ff", "#4338ca"],
    ["#ecfdf5", "#047857"],
    ["#fef3c7", "#b45309"],
    ["#fce7f3", "#be185d"],
    ["#e0f2fe", "#0369a1"],
    ["#f3e8ff", "#7e22ce"],
  ];
  let sum = 0;
  for (let i = 0; i < name.length; i += 1) {
    sum += name.charCodeAt(i);
  }
  return tones[sum % tones.length];
}

export default function PostCard({ post, isOwner, onPreview, onEdit, onDelete }) {
  const author = getAuthorName(post);
  const [bg, fg] = getAvatarTone(author);

  return (
    <article className="post-card">
      <button
        type="button"
        className="post-image-btn"
        onClick={() => onPreview(post)}
        aria-label={`View post: ${post.caption}`}
      >
        <img src={post.image} alt={post.caption} loading="lazy" />
        <span className="image-expand-badge">
          <Maximize2 size={14} />
        </span>
      </button>

      <div className="post-body">
        <div className="post-meta-row">
          <div className="post-meta">
            <span
              className="avatar-xs"
              style={{ backgroundColor: bg, color: fg }}
            >
              {author.slice(0, 2).toUpperCase()}
            </span>
            <span className="post-author">{author}</span>
          </div>

          {isOwner && (
            <div className="post-owner-actions">
              <button
                type="button"
                className="post-action-btn"
                onClick={() => onEdit(post)}
                title="Edit post"
                aria-label={`Edit post: ${post.caption}`}
              >
                <Pencil size={14} />
              </button>
              <button
                type="button"
                className="post-action-btn danger"
                onClick={() => onDelete(post)}
                title="Delete post"
                aria-label={`Delete post: ${post.caption}`}
              >
                <Trash2 size={14} />
              </button>
            </div>
          )}
        </div>
        <p className="post-caption">{post.caption}</p>
      </div>
    </article>
  );
}
