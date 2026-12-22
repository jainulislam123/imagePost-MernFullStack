import { useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2, Upload, X } from "lucide-react";
import { api } from "../api/client.js";

const MAX_FILE_SIZE_MB = 10;

export default function CreatePostModal({ onClose, onPostCreated }) {
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [caption, setCaption] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape" && !uploading) {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, uploading]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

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

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  function handleFileChange(e) {
    selectFile(e.target.files?.[0]);
  }

  function handleDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    selectFile(e.dataTransfer.files?.[0]);
  }

  function clearFile() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(null);
    setPreviewUrl("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!imageFile) {
      setError("Please select an image to upload.");
      return;
    }

    if (!caption.trim()) {
      setError("Please write a caption for your post.");
      return;
    }

    setUploading(true);
    try {
      const data = await api.createPost({
        imageFile,
        caption: caption.trim(),
      });
      onPostCreated(data.post, data.message);
    } catch (err) {
      setError(err.message || "Failed to publish post.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget && !uploading) onClose();
      }}
    >
      <div className="modal-card" role="dialog" aria-modal="true" aria-labelledby="create-post-title">
        <div className="modal-header">
          <div>
            <h2 id="create-post-title">Create new post</h2>
            <p>Upload an image to ImageKit and add a caption.</p>
          </div>
          <button
            type="button"
            className="btn-ghost-icon"
            onClick={onClose}
            disabled={uploading}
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

          {!previewUrl ? (
            <div
              className={`dropzone ${dragActive ? "active" : ""}`}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
            >
              <div className="dropzone-icon">
                <ImagePlus size={26} />
              </div>
              <p className="dropzone-title">
                Drop your image here, or <span>browse</span>
              </p>
              <p className="dropzone-hint">
                PNG, JPG, WEBP or GIF up to {MAX_FILE_SIZE_MB} MB
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                hidden
              />
            </div>
          ) : (
            <div className="preview-box">
              <img src={previewUrl} alt="Upload preview" />
              <div className="preview-bar">
                <span className="preview-filename" title={imageFile?.name}>
                  {imageFile?.name} (
                  {((imageFile?.size || 0) / (1024 * 1024)).toFixed(2)} MB)
                </span>
                <button
                  type="button"
                  className="btn-danger-ghost"
                  onClick={clearFile}
                  disabled={uploading}
                >
                  <Trash2 size={14} />
                  <span>Remove</span>
                </button>
              </div>
            </div>
          )}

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
              disabled={uploading}
            />
          </label>

          <div className="modal-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={onClose}
              disabled={uploading}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={uploading}>
              {uploading ? (
                <>
                  <Loader2 size={16} className="spin" />
                  <span>Uploading...</span>
                </>
              ) : (
                <>
                  <Upload size={16} />
                  <span>Publish post</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
