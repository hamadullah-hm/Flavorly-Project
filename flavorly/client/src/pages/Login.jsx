import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';
import heroTableImg from '../assets/hero-table.jpg';
import { useAuth } from '../context/AuthContext';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const { signIn, resendConfirmation } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [needsConfirm, setNeedsConfirm] = useState(false);
  const [resendMessage, setResendMessage] = useState('');
  const [resending, setResending] = useState(false);
  const [submitting, setSubmitting] = useState(false);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setNeedsConfirm(false);
    setResendMessage('');
    if (!validate()) return;

    try {
      setSubmitting(true);
      await signIn({ email, password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      const msg = err.message || 'Unable to sign in. Please check your credentials.';
      setServerError(msg);
      if (msg.toLowerCase().includes('email not confirmed')) {
        setNeedsConfirm(true);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (!email.trim() || resending) return;
    setResendMessage('');
    try {
      setResending(true);
      await resendConfirmation(email);
      setResendMessage(
        'Confirmation email resent! Please check your Inbox and Spam/Promotions folder.'
      );
    } catch (err) {
      setResendMessage(err.message || 'Could not resend email right now (rate limit).');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-visual">
        <img src={heroTableImg} alt="Freshly prepared meal spread" />
        <div className="auth-visual-content">
          <h2>Welcome back to your kitchen.</h2>
          <p>
            Pick up your weekly meal plan, browse saved favorites, and keep your
            shopping list effortlessly synced across sessions.
          </p>
        </div>
      </div>

      <div className="auth-form-panel">
        <div className="auth-card">
          <h1>Sign in to Flavorly</h1>
          <p className="auth-subtitle">Enter your credentials to access your workspace.</p>

          {serverError && (
            <div className="auth-notice" style={{ backgroundColor: 'var(--color-danger-soft)', color: 'var(--color-danger)', flexDirection: 'column', gap: '8px' }} role="alert">
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>{serverError}</span>
              </div>
              {needsConfirm && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', paddingLeft: '25px' }}>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={handleResend}
                    disabled={resending}
                    style={{ alignSelf: 'flex-start', backgroundColor: '#ffffff' }}
                  >
                    {resending ? 'Sending...' : 'Resend Confirmation Email'}
                  </button>
                  {resendMessage && (
                    <span style={{ fontSize: '0.8rem', color: 'var(--color-primary)' }}>
                      {resendMessage}
                    </span>
                  )}
                </div>
              )}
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

            <button
              type="submit"
              className="btn btn-primary btn-lg btn-full"
              disabled={submitting}
            >
              {submitting ? 'Signing in...' : 'Login'}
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
