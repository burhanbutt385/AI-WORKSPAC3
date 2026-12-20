import { useCallback, useEffect, useState } from 'react';
import { Plus, Sparkles } from 'lucide-react';
import { requirementService } from '../../services/requirementService.js';
import { projectService } from '../../services/projectService.js';
import { aiService } from '../../services/aiService.js';
import { DataTable } from '../../components/common/DataTable.jsx';
import { Badge } from '../../components/common/Badge.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { usePagination } from '../../hooks/usePagination.js';
import { ROLES } from '../../utils/permissions.js';
import { extractErrorMessage, formatDate } from '../../utils/formatters.js';
import { Toast } from '../../components/common/Toast.jsx';

export function ChangeRequestsPage() {
  const { user } = useAuth();
  const isManager = [ROLES.ADMIN, ROLES.PROJECT_MANAGER].includes(user?.role);

  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [impactData, setImpactData] = useState(null);
  const [decisionTarget, setDecisionTarget] = useState(null);
  const [decisionForm, setDecisionForm] = useState({ status: 'UNDER_REVIEW', managerNotes: '' });
  const [form, setForm] = useState({ projectId: '', title: '', description: '', reason: '' });
  const [error, setError] = useState('');

  const { page, limit, setPage } = usePagination();

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [crRes, projRes] = await Promise.all([
        requirementService.listChangeRequests({ page, limit }),
        projectService.list({ limit: 50 }),
      ]);
      setItems(crRes.data || []);
      setMeta(crRes.meta || null);
      setProjects(projRes.data || []);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, limit]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await requirementService.createChangeRequest(form);
      setCreateOpen(false);
      setForm({ projectId: '', title: '', description: '', reason: '' });
      fetchData();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleAnalyzeImpact = async (item) => {
    setError('');
    try {
      const impact = await aiService.analyzeChangeImpact(item.id);
      setImpactData({ title: item.title, ...impact });
      fetchData();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleDecision = async (e) => {
    e.preventDefault();
    if (!decisionTarget) return;
    try {
      await requirementService.updateChangeRequestStatus(decisionTarget.id, decisionForm);
      setDecisionTarget(null);
      fetchData();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const columns = [
    { key: 'title', label: 'Request Title' },
    { key: 'project', label: 'Project', render: (r) => r.project?.name || '—' },
    { key: 'status', label: 'Status', render: (r) => <Badge value={r.status} /> },
    { key: 'submitted_at', label: 'Submitted', render: (r) => formatDate(r.submitted_at) },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) =>
        isManager ? (
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => handleAnalyzeImpact(r)}
              className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:underline"
            >
              <Sparkles className="h-3.5 w-3.5" />
              AI Impact
            </button>
            <button
              type="button"
              onClick={() => {
                setDecisionTarget(r);
                setDecisionForm({ status: r.status, managerNotes: r.manager_notes || '' });
              }}
              className="text-xs font-medium text-slate-700 hover:underline"
            >
              Update Status
            </button>
          </div>
        ) : (
          <span className="text-xs text-slate-500">{r.manager_notes || 'Pending review'}</span>
        ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Change Request Management</h1>
          <p className="text-sm text-slate-500">Client scope changes with Gemini schedule and workload impact analysis</p>
        </div>
        <button type="button" onClick={() => setCreateOpen(true)} className="btn-primary">
          <Plus className="h-4 w-4" />
          New Change Request
        </button>
      </div>

      {error && <Toast type="error">{error}</Toast>}

      <DataTable columns={columns} rows={items} loading={loading} meta={meta} onPageChange={setPage} />

      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="Submit Change Request">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-slate-700">Project</label>
            <select
              required
              className="input-field mt-1"
              value={form.projectId}
              onChange={(e) => setForm({ ...form, projectId: e.target.value })}
            >
              <option value="">Select Project...</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-700">Request Title</label>
            <input
              required
              className="input-field mt-1"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-700">Description</label>
            <textarea
              required
              rows={3}
              className="input-field mt-1"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-700">Business Reason</label>
            <input
              className="input-field mt-1"
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setCreateOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Submit Request
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={Boolean(impactData)} onClose={() => setImpactData(null)} title={`Gemini Impact Analysis — ${impactData?.title || ''}`}>
        {impactData && (
          <div className="space-y-3 text-sm">
            <p>
              <strong>Risk Level:</strong> <Badge value={impactData.overallRiskLevel} /> |{' '}
              <strong>Estimated Schedule Impact:</strong> {impactData.estimatedDelayDays} days
            </p>
            <p className="text-slate-700">{impactData.workloadImpactSummary}</p>
            <div>
              <p className="font-semibold text-slate-900">Impacted Modules</p>
              <ul className="list-disc pl-5 text-slate-600">
                {(impactData.impactedModules || []).map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-lg bg-indigo-50 p-3 text-xs text-indigo-900">
              <strong>Manager Recommendation:</strong> {impactData.managerRecommendation}
            </div>
          </div>
        )}
      </Modal>

      <Modal isOpen={Boolean(decisionTarget)} onClose={() => setDecisionTarget(null)} title="Update Change Request Status">
        <form onSubmit={handleDecision} className="space-y-4">
          <select
            className="input-field"
            value={decisionForm.status}
            onChange={(e) => setDecisionForm({ ...decisionForm, status: e.target.value })}
          >
            <option value="UNDER_REVIEW">UNDER REVIEW</option>
            <option value="APPROVED">APPROVED</option>
            <option value="REJECTED">REJECTED</option>
            <option value="IMPLEMENTED">IMPLEMENTED</option>
          </select>
          <textarea
            rows={3}
            placeholder="Manager decision notes..."
            className="input-field"
            value={decisionForm.managerNotes}
            onChange={(e) => setDecisionForm({ ...decisionForm, managerNotes: e.target.value })}
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setDecisionTarget(null)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Save Decision
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
