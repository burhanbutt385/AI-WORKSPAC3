import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Kanban, List, Plus } from 'lucide-react';
import { ticketService } from '../../services/ticketService.js';
import { projectService } from '../../services/projectService.js';
import { teamService } from '../../services/teamService.js';
import { KanbanBoard } from '../../components/kanban/KanbanBoard.jsx';
import { DataTable } from '../../components/common/DataTable.jsx';
import { SearchFilter } from '../../components/common/SearchFilter.jsx';
import { Badge } from '../../components/common/Badge.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useDebounce } from '../../hooks/useDebounce.js';
import { usePagination } from '../../hooks/usePagination.js';
import { ROLES, getHomePathForRole } from '../../utils/permissions.js';
import { extractErrorMessage, formatDate } from '../../utils/formatters.js';
import { LoadingState } from '../../components/common/LoadingState.jsx';
import { Toast } from '../../components/common/Toast.jsx';

export function TicketsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const canCreate = [ROLES.ADMIN, ROLES.PROJECT_MANAGER, ROLES.TEAM_HEAD].includes(user?.role);

  const [viewMode, setViewMode] = useState('kanban');
  const [tickets, setTickets] = useState([]);
  const [meta, setMeta] = useState(null);
  const [projects, setProjects] = useState([]);
  const [teams, setTeams] = useState([]);
  const [developers, setDevelopers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [projectFilter, setProjectFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    projectId: '',
    teamId: '',
    assignedTo: '',
    title: '',
    description: '',
    ticketType: 'FEATURE',
    priority: 'MEDIUM',
    deadline: '',
    estimatedHours: 4,
  });

  const debouncedSearch = useDebounce(search);
  const { page, limit, setPage } = usePagination(1, 50);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [tRes, pRes] = await Promise.all([
        ticketService.list({
          page,
          limit: viewMode === 'kanban' ? 100 : limit,
          search: debouncedSearch || undefined,
          projectId: projectFilter || undefined,
          status: statusFilter || undefined,
          assignedTo: user?.role === ROLES.DEVELOPER ? user.id : undefined,
        }),
        projectService.list({ limit: 50 }),
      ]);
      setTickets(tRes.data || []);
      setMeta(tRes.meta || null);
      setProjects(pRes.data || []);

      if (canCreate) {
        const [teamsRes, devs] = await Promise.all([
          teamService.listTeams({ limit: 50 }),
          teamService.getDevelopersWorkload(),
        ]);
        setTeams(teamsRes.data || []);
        setDevelopers(devs || []);
      }
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, limit, viewMode, debouncedSearch, projectFilter, statusFilter, user, canCreate]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleMoveTicket = async (ticket, nextStatus) => {
    setError('');
    try {
      await ticketService.update(ticket.id, { status: nextStatus });
      loadData();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const canMoveToStatus = (ticket, nextStatus) => {
    if (user?.role === ROLES.DEVELOPER) {
      return ticket.assigned_to === user.id && nextStatus !== 'DONE';
    }
    return user?.role !== ROLES.CLIENT;
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await ticketService.create({
        ...form,
        teamId: form.teamId || null,
        assignedTo: form.assignedTo || null,
        deadline: form.deadline || null,
      });
      setCreateOpen(false);
      setForm({
        projectId: '',
        teamId: '',
        assignedTo: '',
        title: '',
        description: '',
        ticketType: 'FEATURE',
        priority: 'MEDIUM',
        deadline: '',
        estimatedHours: 4,
      });
      loadData();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const basePath = getHomePathForRole(user?.role);

  const columns = [
    {
      key: 'title',
      label: 'Ticket',
      render: (r) => (
        <button
          type="button"
          onClick={() => navigate(`${basePath}/tickets/${r.id}`)}
          className="font-semibold text-brand-600 hover:underline"
        >
          {r.title}
        </button>
      ),
    },
    { key: 'project', label: 'Project', render: (r) => r.project?.name || '—' },
    { key: 'assignee', label: 'Assignee', render: (r) => r.assignee?.full_name || 'Unassigned' },
    { key: 'priority', label: 'Priority', render: (r) => <Badge value={r.priority} /> },
    { key: 'status', label: 'Status', render: (r) => <Badge value={r.status} /> },
    { key: 'deadline', label: 'Deadline', render: (r) => formatDate(r.deadline) },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Tickets &amp; Kanban Board</h1>
          <p className="text-sm text-slate-500">Track development tickets across BACKLOG → TODO → IN_PROGRESS → IN_REVIEW → DONE</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMode(viewMode === 'kanban' ? 'list' : 'kanban')}
            className="btn-secondary"
          >
            {viewMode === 'kanban' ? <List className="h-4 w-4" /> : <Kanban className="h-4 w-4" />}
            {viewMode === 'kanban' ? 'List View' : 'Kanban View'}
          </button>
          {canCreate && (
            <button type="button" onClick={() => setCreateOpen(true)} className="btn-primary">
              <Plus className="h-4 w-4" />
              Create Ticket
            </button>
          )}
        </div>
      </div>

      {error && <Toast type="error">{error}</Toast>}

      <SearchFilter
        search={search}
        onSearchChange={setSearch}
        placeholder="Search tickets..."
        filters={[
          {
            name: 'Projects',
            value: projectFilter,
            onChange: setProjectFilter,
            options: projects.map((p) => ({ value: p.id, label: p.name })),
          },
          {
            name: 'Statuses',
            value: statusFilter,
            onChange: setStatusFilter,
            options: [
              { value: 'BACKLOG', label: 'Backlog' },
              { value: 'TODO', label: 'To Do' },
              { value: 'IN_PROGRESS', label: 'In Progress' },
              { value: 'IN_REVIEW', label: 'In Review' },
              { value: 'REVISION_REQUIRED', label: 'Revision Required' },
              { value: 'DONE', label: 'Done' },
              { value: 'BLOCKED', label: 'Blocked' },
            ],
          },
        ]}
      />

      {loading ? (
        <LoadingState message="Loading tickets..." />
      ) : viewMode === 'kanban' ? (
        <KanbanBoard
          tickets={tickets}
          onMoveTicket={handleMoveTicket}
          onOpenTicket={(t) => navigate(`${basePath}/tickets/${t.id}`)}
          canMoveToStatus={canMoveToStatus}
        />
      ) : (
        <DataTable columns={columns} rows={tickets} loading={loading} meta={meta} onPageChange={setPage} />
      )}

      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="Create Development Ticket">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
              <label className="text-xs font-medium text-slate-700">Team</label>
              <select
                className="input-field mt-1"
                value={form.teamId}
                onChange={(e) => setForm({ ...form, teamId: e.target.value })}
              >
                <option value="">Select Team (Optional)</option>
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-700">Ticket Title</label>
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
              rows={3}
              className="input-field mt-1"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="text-xs font-medium text-slate-700">Type</label>
              <select
                className="input-field mt-1"
                value={form.ticketType}
                onChange={(e) => setForm({ ...form, ticketType: e.target.value })}
              >
                <option value="FEATURE">FEATURE</option>
                <option value="BUG">BUG</option>
                <option value="IMPROVEMENT">IMPROVEMENT</option>
                <option value="DOCUMENTATION">DOCUMENTATION</option>
                <option value="TESTING">TESTING</option>
                <option value="RESEARCH">RESEARCH</option>
              </select>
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
            <div>
              <label className="text-xs font-medium text-slate-700">Est. Hours</label>
              <input
                type="number"
                min="0"
                className="input-field mt-1"
                value={form.estimatedHours}
                onChange={(e) => setForm({ ...form, estimatedHours: Number(e.target.value) })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-slate-700">Assign Developer</label>
              <select
                className="input-field mt-1"
                value={form.assignedTo}
                onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}
              >
                <option value="">Unassigned</option>
                {developers.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.full_name} ({d.workload?.activeTickets ?? 0} active)
                  </option>
                ))}
              </select>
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
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setCreateOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Create Ticket
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
