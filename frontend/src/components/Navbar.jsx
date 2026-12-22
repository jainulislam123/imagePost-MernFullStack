import { Camera, LogOut, Plus, Search, X } from "lucide-react";

function getInitials(name = "U") {
  return name.slice(0, 2).toUpperCase();
}

export default function Navbar({
  user,
  searchQuery,
  onSearchChange,
  onOpenCreate,
  onLogout,
  loggingOut,
}) {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="navbar-brand">
          <div className="logo-mark">
            <Camera size={18} />
          </div>
          <span className="brand-name">ImagePost</span>
        </div>

        <div className="search-box">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search captions or creators..."
            aria-label="Search posts"
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="navbar-actions">
          <button type="button" className="btn-primary" onClick={onOpenCreate}>
            <Plus size={16} />
            <span className="hide-xs">New Post</span>
          </button>

          <div className="user-chip" title={user?.email || user?.username}>
            <span className="avatar-sm">{getInitials(user?.username)}</span>
            <span className="user-name hide-sm">{user?.username}</span>
          </div>

          <button
            type="button"
            className="btn-ghost-icon"
            onClick={onLogout}
            disabled={loggingOut}
            title="Log out"
            aria-label="Log out"
          >
            <LogOut size={17} />
          </button>
        </div>
      </div>
    </header>
  );
}
