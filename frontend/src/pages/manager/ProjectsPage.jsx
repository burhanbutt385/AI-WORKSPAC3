import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { projectService } from '../../services/projectService.js';
import { teamService } from '../../services/teamService.js';
import { DataTable } from '../../components/common/DataTable.jsx';
import { SearchFilter } from '../../components/common/SearchFilter.jsx';
import { Badge } from '../../components/common/Badge.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useDebounce } from '../../hooks/useDebounce.js';
import { usePagination } from '../../hooks/usePagination.js';
import { ROLES, getHomePathForRole } from '../../utils/permissions.js';
import { extractErrorMessage, formatDate } from '../../utils/formatters.js';
import { Toast } from '../../components/common/Toast.jsx';

export function ProjectsPage() {
  const { user } = useAuth();
  const canManage = [ROLES.ADMIN, ROLES.PROJECT_MANAGER].includes(user?.role);

  const [projects, setProjects] = useState([]);
  const [meta, setMeta] = useState(null);
  const [clients, setClients] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    name: '',
    clientId: '',
    description: '',
    startDate: '',
    deadline: '',
    priority: 'MEDIUM',
    status: 'ACTIVE',
    teamIds: [],
  });

  const debouncedSearch = useDebounce(search);
  const { page, limit, setPage } = usePagination();

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    try {
      const res = await projectService.list({
        page,
        limit,
        search: debouncedSearch || undefined,
        status: statusFilter || undefined,
      });
      setProjects(res.data || []);
      setMeta(res.meta || null);

      if (canManage) {
        const [clientsRes, teamsRes] = await Promise.all([
          teamService.listClients({ limit: 50 }),
          teamService.listTeams({ limit: 50 }),
        ]);
        setClients(clientsRes.data || []);
        setTeams(teamsRes.data || []);
      }
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, limit, debouncedSearch, statusFilter, canManage]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await projectService.create({
        ...form,
        startDate: form.startDate || null,
        deadline: form.deadline || null,
      });
      setModalOpen(false);
      setForm({ name: '', clientId: '', description: '', startDate: '', deadline: '', priority: 'MEDIUM', status: 'ACTIVE', teamIds: [] });
      fetchProjects();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const toggleTeam = (teamId) => {
    setForm((prev) => ({
      ...prev,
      teamIds: prev.teamIds.includes(teamId)
        ? prev.teamIds.filter((id) => id !== teamId)
        : [...prev.teamIds, teamId],
    }));
  };

  const basePath = getHomePathForRole(user?.role);

  const columns = [
    {
      key: 'name',
      label: 'Project',
      render: (r) => (
        <Link to={`${basePath}/projects/${r.id}`} className="font-semibold text-brand-600 hover:underline">
          {r.name}
        </Link>
      ),
    },
    { key: 'client', label: 'Client', render: (r) => r.client?.company_name || '—' },
    {
      key: 'teams',
      label: 'Teams',
      render: (r) => (r.teams?.length ? r.teams.map((t) => t.name).join(', ') : 'Unassigned'),
    },
    {
      key: 'progress',
      label: 'Progress',
      render: (r) => (
        <div className="flex items-center gap-2">
          <div className="h-2 w-20 overflow-hidden rounded-full bg-slate-200">
            <div className="h-full bg-brand-600" style={{ width: `${r.progress_percentage || 0}%` }} />
          </div>
          <span className="text-xs font-medium">{r.progress_percentage || 0}%</span>
        </div>
      ),
    },
    { key: 'priority', label: 'Priority', render: (r) => <Badge value={r.priority} /> },
    { key: 'status', label: 'Status', render: (r) => <Badge value={r.status} /> },
    { key: 'deadline', label: 'Deadline', render: (r) => formatDate(r.deadline) },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Projects</h1>
          <p className="text-sm text-slate-500">Multi-team software projects, milestones, and calculated progress</p>
        </div>
        {canManage && (
          <button type="button" onClick={() => setModalOpen(true)} className="btn-primary">
            <Plus className="h-4 w-4" />
            New Project
          </button>
        )}
      </div>

      {error && <Toast type="error">{error}</Toast>}

      <SearchFilter
        search={search}
        onSearchChange={(val) => {
          setPage(1);
          setSearch(val);
        }}
        placeholder="Search projects..."
        filters={[
          {
            name: 'Statuses',
            value: statusFilter,
            onChange: (val) => {
              setPage(1);
              setStatusFilter(val);
            },
            options: [
              { value: 'PLANNING', label: 'Planning' },
              { value: 'ACTIVE', label: 'Active' },
              { value: 'ON_HOLD', label: 'On Hold' },
              { value: 'UNDER_REVIEW', label: 'Under Review' },
              { value: 'COMPLETED', label: 'Completed' },
            ],
          },
        ]}
      />

      <DataTable columns={columns} rows={projects} loading={loading} meta={meta} onPageChange={setPage} />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Create Software Project">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-slate-700">Project Name</label>
              <input
                required
                className="input-field mt-1"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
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
                    {c.company_name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-700">Description</label>
            <textarea
              rows={2}
              className="input-field mt-1"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="text-xs font-medium text-slate-700">Start Date</label>
              <input
                type="date"
                className="input-field mt-1"
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-700">Deadline</label>
              <input
                type="date"
                className="input-field mt-1"
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
              />
            </div>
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
          </div>

          <div>
            <label className="text-xs font-medium text-slate-700">Assign Teams (Many-to-Many)</label>
            <div className="mt-1 flex flex-wrap gap-2">
              {teams.map((t) => {
                const selected = form.teamIds.includes(t.id);
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => toggleTeam(t.id)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium ${
                      selected
                        ? 'border-brand-600 bg-brand-50 text-brand-700'
                        : 'border-slate-200 bg-white text-slate-600'
                    }`}
                  >
                    {t.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Create Project
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
