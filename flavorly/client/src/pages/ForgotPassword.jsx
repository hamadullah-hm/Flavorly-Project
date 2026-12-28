import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2 } from 'lucide-react';
import heroTableImg from '../assets/hero-table.jpg';
import { useAuth } from '../context/AuthContext';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPassword() {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [serverError, setServerError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(false);
    setServerError('');

    if (!email.trim()) {
      setError('Email address is required.');
      return;
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setError('');
    try {
      setSubmitting(true);
      await resetPassword(email);
      setSubmitted(true);
    } catch (err) {
      setServerError(err.message || 'Unable to send reset email.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-visual">
        <img src={heroTableImg} alt="Freshly prepared meal spread" />
        <div className="auth-visual-content">
          <h2>Quickly regain access.</h2>
          <p>
            We&apos;ll send a secure password reset link directly to your inbox.
          </p>
        </div>
      </div>

      <div className="auth-form-panel">
        <div className="auth-card">
          <h1>Forgot password?</h1>
          <p className="auth-subtitle">
            Enter the email associated with your Flavorly account.
          </p>

          {serverError && (
            <div className="auth-notice" style={{ backgroundColor: 'var(--color-danger-soft)', color: 'var(--color-danger)' }} role="alert">
              <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>{serverError}</span>
            </div>
          )}

          {submitted && (
            <div className="auth-success">
              <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
              <span>
                Password reset instructions sent to <strong>{email}</strong>.
              </span>
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="reset-email" className="form-label">
                Email address
              </label>
              <input
                id="reset-email"
                type="email"
                className={`form-input ${error ? 'is-error' : ''}`}
                placeholder="you@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
              />
              {error && (
                <span className="form-error" role="alert">
                  {error}
                </span>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg btn-full"
              disabled={submitting}
            >
              {submitting ? 'Sending...' : 'Send Reset Instructions'}
            </button>
          </form>

          <p className="auth-footer">
            <Link
              to="/login"
              className="auth-link"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <ArrowLeft size={15} />
              Back to Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
