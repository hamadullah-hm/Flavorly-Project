import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Info } from 'lucide-react';
import heroTableImg from '../assets/hero-table.jpg';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(false);

    if (!email.trim()) {
      setError('Email address is required.');
      return;
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setError('');
    setSubmitted(true);
  };

  return (
    <div className="auth-page">
      <div className="auth-visual">
        <img src={heroTableImg} alt="Freshly prepared meal spread" />
        <div className="auth-visual-content">
          <h2>Quickly regain access.</h2>
          <p>
            Password recovery will be wired directly to Supabase Auth in Phase 3.
          </p>
        </div>
      </div>

      <div className="auth-form-panel">
        <div className="auth-card">
          <h1>Forgot password?</h1>
          <p className="auth-subtitle">
            Enter the email associated with your account to preview the reset flow.
          </p>

          <div className="auth-notice">
            <Info size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>
              Phase 2 UI preview only — no reset emails are actually sent yet.
            </span>
          </div>

          {submitted && (
            <div className="auth-success">
              <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
              <span>
                Validation passed for <strong>{email}</strong> (no email sent in preview mode).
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

            <button type="submit" className="btn btn-primary btn-lg btn-full">
              Send Reset Instructions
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
