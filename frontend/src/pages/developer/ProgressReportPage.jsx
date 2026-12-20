import { useCallback, useEffect, useState } from 'react';
import { ticketService } from '../../services/ticketService.js';
import { DataTable } from '../../components/common/DataTable.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { usePagination } from '../../hooks/usePagination.js';
import { extractErrorMessage, formatDate } from '../../utils/formatters.js';
import { Toast } from '../../components/common/Toast.jsx';

export function ProgressReportPage() {
  const { user } = useAuth();
  const [updates, setUpdates] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ ticketId: '', summary: '', percentComplete: 50, hoursLogged: 2, blockers: '' });
  const [error, setError] = useState('');
  const { page, limit, setPage } = usePagination();

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [progRes, tktRes] = await Promise.all([
        ticketService.listProgress({ page, limit }),
        ticketService.list({ assignedTo: user?.id, limit: 50 }),
      ]);
      setUpdates(progRes.data || []);
      setMeta(progRes.meta || null);
      setTickets(tktRes.data || []);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, limit, user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await ticketService.logProgress(form);
      setForm({ ticketId: '', summary: '', percentComplete: 50, hoursLogged: 2, blockers: '' });
      loadData();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const columns = [
    { key: 'update_date', label: 'Date', render: (r) => formatDate(r.update_date) },
    { key: 'ticket', label: 'Ticket', render: (r) => r.ticket?.title || '—' },
    { key: 'summary', label: 'Summary' },
    { key: 'percent_complete', label: 'Progress', render: (r) => `${r.percent_complete}%` },
    { key: 'hours_logged', label: 'Hours', render: (r) => `${r.hours_logged}h` },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Daily Progress Updates</h1>
        <p className="text-sm text-slate-500">Log daily task execution, hours worked, and blockers</p>
      </div>

      {error && <Toast type="error">{error}</Toast>}

      <form onSubmit={handleSubmit} className="card grid grid-cols-1 gap-4 p-5 md:grid-cols-4">
        <div className="md:col-span-2">
          <label className="text-xs font-medium text-slate-700">Assigned Ticket</label>
          <select
            required
            className="input-field mt-1"
            value={form.ticketId}
            onChange={(e) => setForm({ ...form, ticketId: e.target.value })}
          >
            <option value="">Select Ticket...</option>
            {tickets.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-medium text-slate-700">Completion %</label>
          <input
            type="number"
            min="0"
            max="100"
            required
            className="input-field mt-1"
            value={form.percentComplete}
            onChange={(e) => setForm({ ...form, percentComplete: Number(e.target.value) })}
          />
        </div>
        <div>
          <label className="text-xs font-medium text-slate-700">Hours Logged</label>
          <input
            type="number"
            min="0"
            max="24"
            step="0.5"
            required
            className="input-field mt-1"
            value={form.hoursLogged}
            onChange={(e) => setForm({ ...form, hoursLogged: Number(e.target.value) })}
          />
        </div>
        <div className="md:col-span-3">
          <label className="text-xs font-medium text-slate-700">Work Summary</label>
          <input
            required
            className="input-field mt-1"
            placeholder="Describe what you implemented today..."
            value={form.summary}
            onChange={(e) => setForm({ ...form, summary: e.target.value })}
          />
        </div>
        <div className="flex items-end">
          <button type="submit" className="btn-primary w-full">
            Log Daily Update
          </button>
        </div>
      </form>

      <DataTable columns={columns} rows={updates} loading={loading} meta={meta} onPageChange={setPage} />
    </div>
  );
}
