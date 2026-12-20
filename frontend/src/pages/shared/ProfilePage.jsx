import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth.js';
import { teamService } from '../../services/teamService.js';
import { Badge } from '../../components/common/Badge.jsx';
import { extractErrorMessage } from '../../utils/formatters.js';
import { Toast } from '../../components/common/Toast.jsx';

export function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [skills, setSkills] = useState((user?.skills || []).join(', '));
  const [experienceSummary, setExperienceSummary] = useState(user?.experience_summary || '');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');
    try {
      await teamService.updateUser(user.id, {
        fullName,
        skills: skills
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        experienceSummary,
      });
      await refreshUser();
      setMessage('Profile updated successfully.');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">My Profile</h1>
        <p className="text-sm text-slate-500">Manage your developer skills and workspace account details</p>
      </div>

      {message && <Toast type="success">{message}</Toast>}
      {error && <Toast type="error">{error}</Toast>}

      <form onSubmit={handleSave} className="card space-y-4 p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-900">{user?.email}</p>
          </div>
          <Badge value={user?.role} />
        </div>

        <div>
          <label className="text-xs font-medium text-slate-700">Full Name</label>
          <input required className="input-field mt-1" value={fullName} onChange={(e) => setFullName(e.target.value)} />
        </div>

        <div>
          <label className="text-xs font-medium text-slate-700">Skills (comma separated)</label>
          <input className="input-field mt-1" value={skills} onChange={(e) => setSkills(e.target.value)} />
        </div>

        <div>
          <label className="text-xs font-medium text-slate-700">Experience Summary</label>
          <textarea
            rows={3}
            className="input-field mt-1"
            value={experienceSummary}
            onChange={(e) => setExperienceSummary(e.target.value)}
          />
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Saving...' : 'Update Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}
