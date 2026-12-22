import { useState } from "react";
import {
  Camera,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  User,
  Sparkles,
} from "lucide-react";
import { api } from "../api/client.js";

export default function AuthView({ onAuthSuccess }) {
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [identifier, setIdentifier] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isLogin = mode === "login";

  function switchMode(nextMode) {
    setMode(nextMode);
    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (isLogin) {
      if (!identifier.trim() || !password) {
        setError("Please enter your username/email and password.");
        return;
      }
    } else {
      if (!username.trim() || !email.trim() || !password) {
        setError("Please fill in username, email, and password.");
        return;
      }
      if (password.length < 6) {
        setError("Password must be at least 6 characters.");
        return;
      }
    }

    setSubmitting(true);
    try {
      const data = isLogin
        ? await api.login({ identifier, password })
        : await api.register({
            username: username.trim(),
            email: email.trim(),
            password,
          });
      onAuthSuccess(data.user, data.message);
    } catch (err) {
      setError(err.message || "Authentication failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-hero">
        <div className="auth-hero-overlay" />
        <div className="auth-hero-content">
          <div className="brand-pill">
            <Camera size={16} />
            <span>ImagePost</span>
          </div>
          <h1>Capture moments. Share them cleanly.</h1>
          <p>
            A focused visual feed powered by ImageKit cloud storage, MongoDB,
            and secure cookie-based sessions.
          </p>
          <div className="hero-highlights">
            <div className="hero-chip">
              <Sparkles size={14} />
              <span>Instant cloud image uploads</span>
            </div>
            <div className="hero-chip">
              <Lock size={14} />
              <span>JWT + HTTP-only cookie auth</span>
            </div>
          </div>
        </div>
      </div>

      <div className="auth-panel">
        <div className="auth-card">
          <div className="auth-mobile-brand">
            <div className="logo-mark">
              <Camera size={18} />
            </div>
            <span>ImagePost</span>
          </div>

          <div className="auth-header">
            <h2>{isLogin ? "Welcome back" : "Create your account"}</h2>
            <p>
              {isLogin
                ? "Sign in with your username or email to view and share posts."
                : "Join ImagePost to upload photos and explore the feed."}
            </p>
          </div>

          <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              role="tab"
              aria-selected={isLogin}
              className={`auth-tab ${isLogin ? "active" : ""}`}
              onClick={() => switchMode("login")}
            >
              Sign in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={!isLogin}
              className={`auth-tab ${!isLogin ? "active" : ""}`}
              onClick={() => switchMode("register")}
            >
              Create account
            </button>
          </div>

          {error && (
            <div className="alert-error" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            {isLogin ? (
              <label className="field">
                <span>Username or email</span>
                <div className="input-wrap">
                  <User size={16} className="input-icon" />
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="johndoe or john@example.com"
                    autoComplete="username"
                    required
                  />
                </div>
              </label>
            ) : (
              <>
                <label className="field">
                  <span>Username</span>
                  <div className="input-wrap">
                    <User size={16} className="input-icon" />
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Pick a username"
                      autoComplete="username"
                      required
                    />
                  </div>
                </label>

                <label className="field">
                  <span>Email</span>
                  <div className="input-wrap">
                    <Mail size={16} className="input-icon" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      autoComplete="email"
                      required
                    />
                  </div>
                </label>
              </>
            )}

            <label className="field">
              <span>Password</span>
              <div className="input-wrap">
                <Lock size={16} className="input-icon" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isLogin ? "Enter your password" : "At least 6 characters"}
                  autoComplete={isLogin ? "current-password" : "new-password"}
                  required
                />
                <button
                  type="button"
                  className="icon-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>

            <button
              type="submit"
              className="btn-primary btn-full"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <Loader2 size={16} className="spin" />
                  <span>{isLogin ? "Signing in..." : "Creating account..."}</span>
                </>
              ) : (
                <span>{isLogin ? "Sign in" : "Create account"}</span>
              )}
            </button>
          </form>

          <p className="auth-switch-hint">
            {isLogin ? "New to ImagePost? " : "Already have an account? "}
            <button
              type="button"
              className="text-link"
              onClick={() => switchMode(isLogin ? "register" : "login")}
            >
              {isLogin ? "Create an account" : "Sign in instead"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
