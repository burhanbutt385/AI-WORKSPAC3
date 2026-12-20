import { useCallback, useEffect, useState } from 'react';
import { Plus, Sparkles } from 'lucide-react';
import { requirementService } from '../../services/requirementService.js';
import { projectService } from '../../services/projectService.js';
import { teamService } from '../../services/teamService.js';
import { DataTable } from '../../components/common/DataTable.jsx';
import { SearchFilter } from '../../components/common/SearchFilter.jsx';
import { Badge } from '../../components/common/Badge.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import { RequirementAnalysisModal } from '../../components/ai/RequirementAnalysisModal.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useDebounce } from '../../hooks/useDebounce.js';
import { usePagination } from '../../hooks/usePagination.js';
import { ROLES } from '../../utils/permissions.js';
import { extractErrorMessage, formatDate } from '../../utils/formatters.js';
import { Toast } from '../../components/common/Toast.jsx';

export function RequirementsPage() {
  const { user } = useAuth();
  const isManager = [ROLES.ADMIN, ROLES.PROJECT_MANAGER].includes(user?.role);

  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [projects, setProjects] = useState([]);
  const [teams, setTeams] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [reviewTarget, setReviewTarget] = useState(null);
  const [aiTarget, setAiTarget] = useState(null);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    clientId: '',
    projectId: '',
    title: '',
    description: '',
    businessObjectives: '',
    requiredFeatures: '',
    expectedDeliverables: '',
    preferredTechnology: '',
    deadline: '',
    priority: 'MEDIUM',
  });

  const [reviewForm, setReviewForm] = useState({
    status: 'UNDER_REVIEW',
    internalNotes: '',
    clarificationRequest: '',
  });

  const debouncedSearch = useDebounce(search);
  const { page, limit, setPage } = usePagination();

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [reqRes, projRes] = await Promise.all([
        requirementService.list({
          page,
          limit,
          search: debouncedSearch || undefined,
          status: statusFilter || undefined,
        }),
        projectService.list({ limit: 50 }),
      ]);
      setItems(reqRes.data || []);
      setMeta(reqRes.meta || null);
      setProjects(projRes.data || []);

      if (isManager) {
        const [teamsRes, clientsRes] = await Promise.all([
          teamService.listTeams({ limit: 50 }),
          teamService.listClients({ limit: 50 }),
        ]);
        setTeams(teamsRes.data || []);
        setClients(clientsRes.data || []);
      }
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, limit, debouncedSearch, statusFilter, isManager]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await requirementService.create({
        ...form,
        clientId: isManager ? form.clientId : undefined,
        projectId: form.projectId || null,
        deadline: form.deadline || null,
        requiredFeatures: form.requiredFeatures
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      setCreateOpen(false);
      setForm({
        clientId: '',
        projectId: '',
        title: '',
        description: '',
        businessObjectives: '',
        requiredFeatures: '',
        expectedDeliverables: '',
        preferredTechnology: '',
        deadline: '',
        priority: 'MEDIUM',
      });
      fetchAll();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewTarget) return;
    try {
      await requirementService.review(reviewTarget.id, reviewForm);
      setReviewTarget(null);
      fetchAll();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const columns = [
    { key: 'title', label: 'Title' },
    { key: 'client', label: 'Client', render: (r) => r.client?.company_name || '—' },
    { key: 'priority', label: 'Priority', render: (r) => <Badge value={r.priority} /> },
    { key: 'status', label: 'Status', render: (r) => <Badge value={r.status} /> },
    { key: 'deadline', label: 'Deadline', render: (r) => formatDate(r.deadline) },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) =>
        isManager ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setReviewTarget(r);
                setReviewForm({
                  status: r.status,
                  internalNotes: r.internal_notes || '',
                  clarificationRequest: r.clarification_request || '',
                });
              }}
              className="text-xs font-medium text-slate-700 hover:underline"
            >
              Review
            </button>
            <button
              type="button"
              onClick={() => setAiTarget(r)}
              className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:underline"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Gemini Plan
            </button>
          </div>
        ) : (
          <span className="text-xs text-slate-400">{r.clarification_request ? 'Clarification requested' : 'Submitted'}</span>
        ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Requirements Management</h1>
          <p className="text-sm text-slate-500">Client specifications, review decisions, and Gemini AI task breakdown</p>
        </div>
        <button type="button" onClick={() => setCreateOpen(true)} className="btn-primary">
          <Plus className="h-4 w-4" />
          Submit Requirement
        </button>
      </div>

      {error && <Toast type="error">{error}</Toast>}

      <SearchFilter
        search={search}
        onSearchChange={(val) => {
          setPage(1);
          setSearch(val);
        }}
        placeholder="Search requirements..."
        filters={[
          {
            name: 'Statuses',
            value: statusFilter,
            onChange: (val) => {
              setPage(1);
              setStatusFilter(val);
            },
            options: [
              { value: 'SUBMITTED', label: 'Submitted' },
              { value: 'UNDER_REVIEW', label: 'Under Review' },
              { value: 'NEEDS_CLARIFICATION', label: 'Needs Clarification' },
              { value: 'APPROVED', label: 'Approved' },
              { value: 'REJECTED', label: 'Rejected' },
            ],
          },
        ]}
      />

      <DataTable columns={columns} rows={items} loading={loading} meta={meta} onPageChange={setPage} />

      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="Submit Project Requirement">
        <form onSubmit={handleCreate} className="space-y-4">
          {isManager && (
            <div>
              <label className="text-xs font-medium text-slate-700">Client</label>
              <select
                required
                className="input-field mt-1"
                value={form.clientId}
                onChange={(e) => setForm({ ...form, clientId: e.target.value })}
              >
                <option value="">Select Client...</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.company_name} ({c.client_name})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-slate-700">Requirement Title</label>
              <input
                required
                className="input-field mt-1"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-700">Linked Project (Optional)</label>
              <select
                className="input-field mt-1"
                value={form.projectId}
                onChange={(e) => setForm({ ...form, projectId: e.target.value })}
              >
                <option value="">New / Unlinked Project</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-700">Project Description</label>
            <textarea
              required
              rows={3}
              className="input-field mt-1"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-slate-700">Business Objectives</label>
              <input
                className="input-field mt-1"
                value={form.businessObjectives}
                onChange={(e) => setForm({ ...form, businessObjectives: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-700">Preferred Technology</label>
              <input
                className="input-field mt-1"
                placeholder="React, Node.js, PostgreSQL"
                value={form.preferredTechnology}
                onChange={(e) => setForm({ ...form, preferredTechnology: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-700">Required Features (comma separated)</label>
            <input
              className="input-field mt-1"
              placeholder="Authentication, Inventory, Billing, Admin Reports"
              value={form.requiredFeatures}
              onChange={(e) => setForm({ ...form, requiredFeatures: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-slate-700">Priority</label>
              <select
                className="input-field mt-1"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
              >
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
                <option value="CRITICAL">CRITICAL</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-700">Target Deadline</label>
              <input
                type="date"
                className="input-field mt-1"
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setCreateOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Submit Requirement
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={Boolean(reviewTarget)} onClose={() => setReviewTarget(null)} title={`Review: ${reviewTarget?.title || ''}`}>
        <form onSubmit={handleReviewSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-slate-700">Approval Status</label>
            <select
              className="input-field mt-1"
              value={reviewForm.status}
              onChange={(e) => setReviewForm({ ...reviewForm, status: e.target.value })}
            >
              <option value="UNDER_REVIEW">UNDER REVIEW</option>
              <option value="NEEDS_CLARIFICATION">NEEDS CLARIFICATION</option>
              <option value="APPROVED">APPROVED</option>
              <option value="REJECTED">REJECTED</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-700">Clarification Request (visible to client)</label>
            <textarea
              rows={2}
              className="input-field mt-1"
              value={reviewForm.clarificationRequest}
              onChange={(e) => setReviewForm({ ...reviewForm, clarificationRequest: e.target.value })}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-700">Internal Manager Notes</label>
            <textarea
              rows={2}
              className="input-field mt-1"
              value={reviewForm.internalNotes}
              onChange={(e) => setReviewForm({ ...reviewForm, internalNotes: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setReviewTarget(null)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Save Decision
            </button>
          </div>
        </form>
      </Modal>

      <RequirementAnalysisModal
        isOpen={Boolean(aiTarget)}
        onClose={() => setAiTarget(null)}
        requirement={aiTarget}
        projects={projects}
        teams={teams}
        onApproved={fetchAll}
      />
    </div>
  );
}
