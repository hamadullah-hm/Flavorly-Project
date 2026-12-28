import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Info, LogOut } from 'lucide-react';
import { loadFromStorage, saveToStorage } from '../utils/storage';

const PROFILE_STORAGE_KEY = 'flavorly_profile';
const DEFAULT_PROFILE = {
  name: 'Amira Khan',
  email: 'amira.khan@example.com',
  bio: 'Home cook focused on quick Mediterranean dinners and seasonal weekend baking.',
};

export default function Profile() {
  const initial = loadFromStorage(PROFILE_STORAGE_KEY, DEFAULT_PROFILE);
  const [name, setName] = useState(initial.name);
  const [email, setEmail] = useState(initial.email);
  const [bio, setBio] = useState(initial.bio);
  const [saved, setSaved] = useState(false);

  const initials = name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'FL';

  const handleSave = (e) => {
    e.preventDefault();
    saveToStorage(PROFILE_STORAGE_KEY, {
      name: name.trim() || DEFAULT_PROFILE.name,
      email: email.trim() || DEFAULT_PROFILE.email,
      bio: bio.trim(),
    });
    window.dispatchEvent(new Event('flavorly-profile-updated'));
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '680px' }}>
      <div className="panel-card">
        <div className="panel-card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <span
              className="dashboard-avatar"
              style={{ width: '52px', height: '52px', fontSize: '1.1rem' }}
            >
              {initials}
            </span>
            <div>
              <h2>{name || 'Flavorly User'}</h2>
              <p style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)' }}>
                {email}
              </p>
            </div>
          </div>
          <span className="badge">Local Profile</span>
        </div>

        <div className="auth-notice">
          <Info size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>
            Profile changes are saved locally in your browser. Avatar uploads and
            secure authentication require Supabase Storage &amp; Auth (not yet configured).
          </span>
        </div>

        {saved && (
          <div className="auth-success">
            <CheckCircle2 size={18} />
            <span>Profile changes saved locally.</span>
          </div>
        )}

        <form className="auth-form" onSubmit={handleSave}>
          <div className="form-group">
            <label htmlFor="profile-name" className="form-label">
              Display Name
            </label>
            <input
              id="profile-name"
              type="text"
              className="form-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="profile-email" className="form-label">
              Email Address
            </label>
            <input
              id="profile-email"
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="profile-bio" className="form-label">
              Kitchen Bio
            </label>
            <textarea
              id="profile-bio"
              className="form-textarea"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <button type="submit" className="btn btn-primary">
              Save Changes
            </button>
            <Link to="/" className="btn btn-danger">
              <LogOut size={16} />
              Logout
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
