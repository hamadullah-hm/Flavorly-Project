import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Settings() {
  const { profile, updateProfile } = useAuth();
  const [diet, setDiet] = useState(profile?.dietary_preference || 'Balanced');
  const [weeklyReminder, setWeeklyReminder] = useState(
    profile?.weekly_reminder ?? true
  );
  const [metricUnits, setMetricUnits] = useState(profile?.metric_units ?? false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (profile) {
      setDiet(profile.dietary_preference || 'Balanced');
      setWeeklyReminder(profile.weekly_reminder ?? true);
      setMetricUnits(profile.metric_units ?? false);
    }
  }, [profile]);

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSaved(false);
    try {
      setSaving(true);
      await updateProfile({
        dietary_preference: diet,
        weekly_reminder: weeklyReminder,
        metric_units: metricUnits,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError(err.message || 'Could not save preferences.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="panel-card" style={{ maxWidth: '680px' }}>
      <div className="panel-card-header">
        <h2>Preferences &amp; Settings</h2>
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
          <span>Preferences saved to your Supabase profile.</span>
        </div>
      )}

      <form className="auth-form" onSubmit={handleSave}>
        <div className="form-group">
          <label htmlFor="diet-pref" className="form-label">
            Dietary Preference
          </label>
          <select
            id="diet-pref"
            className="form-select"
            value={diet}
            onChange={(e) => setDiet(e.target.value)}
          >
            <option value="Balanced">Balanced</option>
            <option value="Vegetarian">Vegetarian</option>
            <option value="High Protein">High Protein</option>
            <option value="Mediterranean">Mediterranean</option>
          </select>
        </div>

        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 16px',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'var(--color-bg)',
            border: '1px solid var(--color-border)',
            cursor: 'pointer',
          }}
        >
          <span>
            <strong style={{ display: 'block', color: 'var(--color-primary)', fontSize: '0.94rem' }}>
              Weekly meal plan reminder
            </strong>
            <span style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
              Receive a Sunday prompt to prepare your upcoming week.
            </span>
          </span>
          <input
            type="checkbox"
            checked={weeklyReminder}
            onChange={(e) => setWeeklyReminder(e.target.checked)}
            style={{ width: '18px', height: '18px', accentColor: 'var(--color-primary)' }}
          />
        </label>

        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 16px',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'var(--color-bg)',
            border: '1px solid var(--color-border)',
            cursor: 'pointer',
          }}
        >
          <span>
            <strong style={{ display: 'block', color: 'var(--color-primary)', fontSize: '0.94rem' }}>
              Use metric measurements
            </strong>
            <span style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
              Prefer grams and milliliters over cups and ounces.
            </span>
          </span>
          <input
            type="checkbox"
            checked={metricUnits}
            onChange={(e) => setMetricUnits(e.target.checked)}
            style={{ width: '18px', height: '18px', accentColor: 'var(--color-primary)' }}
          />
        </label>

        <div>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Preferences'}
          </button>
        </div>
      </form>
    </div>
  );
}
