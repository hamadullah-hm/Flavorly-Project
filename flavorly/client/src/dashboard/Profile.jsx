import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, profile, updateProfile, signOut } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState(
    profile?.display_name || user?.user_metadata?.display_name || ''
  );
  const [bio, setBio] = useState(profile?.bio || '');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (profile) {
      setName(profile.display_name || '');
      setBio(profile.bio || '');
    }
  }, [profile]);

  const email = user?.email || '';
  const initials =
    name
      .trim()
      .split(/\s+/)
      .map((part) => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || 'FL';

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSaved(false);
    try {
      setSaving(true);
      await updateProfile({
        display_name: name.trim() || 'Flavorly Cook',
        bio: bio.trim(),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError(err.message || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/', { replace: true });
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
              <h2>{name || 'Flavorly Cook'}</h2>
              <p style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)' }}>
                {email}
              </p>
            </div>
          </div>
          <span className="badge badge-success">Supabase Synced</span>
        </div>

        {error && (
          <div
            className="auth-notice"
            style={{ backgroundColor: 'var(--color-danger-soft)', color: 'var(--color-danger)' }}
            role="alert"
          >
            <AlertCircle size={17} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        {saved && (
          <div className="auth-success">
            <CheckCircle2 size={18} />
            <span>Profile updated in Supabase.</span>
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
              Account Email
            </label>
            <input
              id="profile-email"
              type="email"
              className="form-input"
              value={email}
              disabled
              style={{ opacity: 0.72, cursor: 'not-allowed' }}
            />
          </div>

          <div className="form-group">
            <label htmlFor="profile-bio" className="form-label">
              Kitchen Bio
            </label>
            <textarea
              id="profile-bio"
              className="form-textarea"
              placeholder="Tell us about your cooking style..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
            <button type="button" onClick={handleLogout} className="btn btn-danger">
              <LogOut size={16} />
              Logout
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
