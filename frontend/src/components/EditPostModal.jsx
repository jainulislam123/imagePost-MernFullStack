import { useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2, RotateCcw, Save, X } from "lucide-react";
import { api } from "../api/client.js";

const MAX_FILE_SIZE_MB = 10;

export default function EditPostModal({ post, onClose, onPostUpdated }) {
  const [caption, setCaption] = useState(post.caption || "");
  const [newImageFile, setNewImageFile] = useState(null);
  const [newPreviewUrl, setNewPreviewUrl] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape" && !saving) onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, saving]);

  useEffect(() => {
    return () => {
      if (newPreviewUrl) URL.revokeObjectURL(newPreviewUrl);
    };
  }, [newPreviewUrl]);

  function selectFile(file) {
    setError("");
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file (PNG, JPG, WEBP, GIF).");
      return;
    }

    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      setError(`Image must be smaller than ${MAX_FILE_SIZE_MB} MB.`);
      return;
    }

    if (newPreviewUrl) URL.revokeObjectURL(newPreviewUrl);
    setNewImageFile(file);
    setNewPreviewUrl(URL.createObjectURL(file));
  }

  function revertImage() {
    if (newPreviewUrl) URL.revokeObjectURL(newPreviewUrl);
    setNewImageFile(null);
    setNewPreviewUrl("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const trimmedCaption = caption.trim();
    if (!trimmedCaption) {
      setError("Caption cannot be empty.");
      return;
    }

    const captionChanged = trimmedCaption !== (post.caption || "").trim();
    if (!captionChanged && !newImageFile) {
      onClose();
      return;
    }

    setSaving(true);
    try {
      const data = await api.updatePost({
        id: post._id,
        imageFile: newImageFile,
        caption: trimmedCaption,
      });
      onPostUpdated(data.post, data.message);
    } catch (err) {
      setError(err.message || "Failed to update post.");
    } finally {
      setSaving(false);
    }
  }

  const displayedImage = newPreviewUrl || post.image;

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-post-title"
      >
        <div className="modal-header">
          <div>
            <h2 id="edit-post-title">Edit post</h2>
            <p>Update the caption or replace the image.</p>
          </div>
          <button
            type="button"
            className="btn-ghost-icon"
            onClick={onClose}
            disabled={saving}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          {error && (
            <div className="alert-error" role="alert">
              {error}
            </div>
          )}

          <div
            className={`preview-box ${dragActive ? "drag-highlight" : ""}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setDragActive(false);
              selectFile(e.dataTransfer.files?.[0]);
            }}
          >
            <img src={displayedImage} alt="Post preview" />
            <div className="preview-bar">
              <span className="preview-filename">
                {newImageFile
                  ? `New: ${newImageFile.name}`
                  : "Current image (drop a new one to replace)"}
              </span>
              <div className="preview-bar-actions">
                {newImageFile && (
                  <button
                    type="button"
                    className="btn-inline-subtle"
                    onClick={revertImage}
                    disabled={saving}
                  >
                    <RotateCcw size={13} />
                    <span>Revert</span>
                  </button>
                )}
                <button
                  type="button"
                  className="btn-inline-accent"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={saving}
                >
                  <ImagePlus size={14} />
                  <span>{newImageFile ? "Change" : "Replace image"}</span>
                </button>
              </div>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => selectFile(e.target.files?.[0])}
              hidden
            />
          </div>

          <label className="field">
            <div className="field-label-row">
              <span>Caption</span>
              <span className="char-count">{caption.length}/300</span>
            </div>
            <textarea
              rows={3}
              maxLength={300}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Write something about this shot..."
              disabled={saving}
            />
          </label>

          <div className="modal-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? (
                <>
                  <Loader2 size={16} className="spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save size={16} />
                  <span>Save changes</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
