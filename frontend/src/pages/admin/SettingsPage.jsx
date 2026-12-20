import { useEffect, useState } from 'react';
import { teamService } from '../../services/teamService.js';
import { reportService } from '../../services/reportService.js';
import { DataTable } from '../../components/common/DataTable.jsx';
import { usePagination } from '../../hooks/usePagination.js';
import { extractErrorMessage, formatDateTime } from '../../utils/formatters.js';
import { Toast } from '../../components/common/Toast.jsx';

export function SettingsPage() {
  const [company, setCompany] = useState(null);
  const [form, setForm] = useState({ name: '', industry: '', website: '' });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    teamService
      .getCompany()
      .then((c) => {
        setCompany(c);
        setForm({ name: c.name || '', industry: c.industry || '', website: c.website || '' });
      })
      .catch((err) => setError(extractErrorMessage(err)));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');
    try {
      const updated = await teamService.updateCompany(form);
      setCompany(updated);
      setMessage('Organization settings updated.');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Organization &amp; System Settings</h1>
        <p className="text-sm text-slate-500">Manage company metadata and workspace configuration</p>
      </div>
      {message && <Toast type="success">{message}</Toast>}
      {error && <Toast type="error">{error}</Toast>}
      <form onSubmit={handleSave} className="card space-y-4 p-6">
        <div>
          <label className="text-xs font-medium text-slate-700">Company Name</label>
          <input
            required
            className="input-field mt-1"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>
        <div>
          <label className="text-xs font-medium text-slate-700">Industry</label>
          <input
            className="input-field mt-1"
            value={form.industry}
            onChange={(e) => setForm({ ...form, industry: e.target.value })}
          />
        </div>
        <div>
          <label className="text-xs font-medium text-slate-700">Website</label>
          <input
            className="input-field mt-1"
            value={form.website}
            onChange={(e) => setForm({ ...form, website: e.target.value })}
          />
        </div>
        <div className="flex items-center justify-between pt-2">
          <span className="text-xs text-slate-400">Slug: {company?.slug || '—'}</span>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}

export function ActivityLogsPage() {
  const [logs, setLogs] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const { page, limit, setPage } = usePagination(1, 15);

  useEffect(() => {
    setLoading(true);
    reportService
      .getActivityLogs({ page, limit })
      .then((res) => {
        setLogs(res.data || []);
        setMeta(res.meta || null);
      })
      .finally(() => setLoading(false));
  }, [page, limit]);

  const columns = [
    { key: 'created_at', label: 'Timestamp', render: (r) => formatDateTime(r.created_at) },
    { key: 'actor', label: 'Actor', render: (r) => r.actor?.full_name || 'System' },
    { key: 'action', label: 'Action', render: (r) => r.action.replace(/_/g, ' ') },
    { key: 'entity_type', label: 'Entity' },
    { key: 'details', label: 'Details', render: (r) => JSON.stringify(r.details || {}) },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Organization Activity Logs</h1>
        <p className="text-sm text-slate-500">Audit trail of authentication, approvals, projects, and AI operations</p>
      </div>
      <DataTable columns={columns} rows={logs} loading={loading} meta={meta} onPageChange={setPage} />
    </div>
  );
}
