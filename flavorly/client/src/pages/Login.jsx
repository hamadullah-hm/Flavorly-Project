import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Eye, EyeOff, Info } from 'lucide-react';
import heroTableImg from '../assets/hero-table.jpg';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const validate = () => {
    const next = {};
    if (!email.trim()) {
      next.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }

    if (!password) {
      next.password = 'Password is required.';
    } else if (password.length < 6) {
      next.password = 'Password must be at least 6 characters.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(false);
    if (!validate()) return;
    setSubmitted(true);
  };

  return (
    <div className="auth-page">
      <div className="auth-visual">
        <img src={heroTableImg} alt="Freshly prepared meal spread" />
        <div className="auth-visual-content">
          <h2>Welcome back to your kitchen.</h2>
          <p>
            Pick up your weekly meal plan, browse saved favorites, and keep your
            shopping list effortlessly organized.
          </p>
        </div>
      </div>

      <div className="auth-form-panel">
        <div className="auth-card">
          <h1>Sign in to Flavorly</h1>
          <p className="auth-subtitle">Enter your credentials to preview the login flow.</p>

          <div className="auth-notice">
            <Info size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>
              Phase 2 UI preview only. Real authentication with Supabase will be
              connected in Phase 3.
            </span>
          </div>

          {submitted && (
            <div className="auth-success">
              <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
              <span>
                Validation passed (no real login performed).{' '}
                <Link to="/dashboard" className="auth-link">
                  Preview Dashboard →
                </Link>
              </span>
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="login-email" className="form-label">
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                className={`form-input ${errors.email ? 'is-error' : ''}`}
                placeholder="you@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                }}
              />
              {errors.email && (
                <span className="form-error" role="alert">
                  {errors.email}
                </span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="login-password" className="form-label">
                Password
              </label>
              <div className="password-input-wrap">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  className={`form-input ${errors.password ? 'is-error' : ''}`}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                  }}
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && (
                <span className="form-error" role="alert">
                  {errors.password}
                </span>
              )}
            </div>

            <div className="auth-row">
              <label
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px',
                  color: 'var(--color-text-muted)',
                }}
              >
                <input type="checkbox" style={{ accentColor: 'var(--color-primary)' }} />
                Remember me
              </label>
              <Link to="/forgot-password" className="auth-link">
                Forgot password?
              </Link>
            </div>

            <button type="submit" className="btn btn-primary btn-lg btn-full">
              Login
            </button>
          </form>

          <p className="auth-footer">
            New to Flavorly?{' '}
            <Link to="/signup" className="auth-link">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
