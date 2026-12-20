import { useCallback, useEffect, useState } from 'react';
import { PasswordInput } from '../../components/common/PasswordInput.jsx';
import { UserPlus } from 'lucide-react';
import { teamService } from '../../services/teamService.js';
import { DataTable } from '../../components/common/DataTable.jsx';
import { SearchFilter } from '../../components/common/SearchFilter.jsx';
import { Badge } from '../../components/common/Badge.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import { useDebounce } from '../../hooks/useDebounce.js';
import { usePagination } from '../../hooks/usePagination.js';
import { extractErrorMessage } from '../../utils/formatters.js';
import { Toast } from '../../components/common/Toast.jsx';

export function UsersPage() {
  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    role: 'DEVELOPER',
    skills: '',
    experienceSummary: '',
  });

  const debouncedSearch = useDebounce(search);
  const { page, limit, setPage } = usePagination();

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await teamService.listUsers({
        page,
        limit,
        search: debouncedSearch || undefined,
        role: roleFilter || undefined,
      });
      setUsers(res.data || []);
      setMeta(res.meta || null);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, limit, debouncedSearch, roleFilter]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await teamService.createUser({
        ...form,
        skills: form.skills
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      setModalOpen(false);
      setForm({ fullName: '', email: '', password: '', role: 'DEVELOPER', skills: '', experienceSummary: '' });
      fetchUsers();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleToggleStatus = async (userRow) => {
    try {
      if (userRow.status === 'ACTIVE') {
        await teamService.deactivateUser(userRow.id);
      } else {
        await teamService.updateUser(userRow.id, { status: 'ACTIVE' });
      }
      fetchUsers();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const columns = [
    { key: 'full_name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'role', label: 'Role', render: (r) => <Badge value={r.role} /> },
    {
      key: 'skills',
      label: 'Skills',
      render: (r) => (r.skills?.length ? r.skills.join(', ') : '—'),
    },
    { key: 'status', label: 'Status', render: (r) => <Badge value={r.status} /> },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <button
          type="button"
          onClick={() => handleToggleStatus(r)}
          className="text-xs font-medium text-brand-600 hover:underline"
        >
          {r.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Users &amp; Role Management</h1>
          <p className="text-sm text-slate-500">Register and manage Admins, PMs, Team Heads, Developers, and Clients</p>
        </div>
        <button type="button" onClick={() => setModalOpen(true)} className="btn-primary">
          <UserPlus className="h-4 w-4" />
          Register User
        </button>
      </div>

      {error && <Toast type="error">{error}</Toast>}

      <SearchFilter
        search={search}
        onSearchChange={(val) => {
          setPage(1);
          setSearch(val);
        }}
        placeholder="Search by name, email, or experience..."
        filters={[
          {
            name: 'Roles',
            value: roleFilter,
            onChange: (val) => {
              setPage(1);
              setRoleFilter(val);
            },
            options: [
              { value: 'ADMIN', label: 'Admin' },
              { value: 'PROJECT_MANAGER', label: 'Project Manager' },
              { value: 'TEAM_HEAD', label: 'Team Head' },
              { value: 'DEVELOPER', label: 'Developer' },
              { value: 'CLIENT', label: 'Client' },
            ],
          },
        ]}
      />

      <DataTable columns={columns} rows={users} loading={loading} meta={meta} onPageChange={setPage} />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Register New Workspace User">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-slate-700">Full Name</label>
              <input
                required
                className="input-field mt-1"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-700">Role</label>
              <select
                className="input-field mt-1"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
              >
                <option value="DEVELOPER">Developer</option>
                <option value="TEAM_HEAD">Team Head</option>
                <option value="PROJECT_MANAGER">Project Manager</option>
                <option value="ADMIN">Admin</option>
                <option value="CLIENT">Client</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-slate-700">Email</label>
              <input
                type="email"
                required
                className="input-field mt-1"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-700">Temporary Password</label>
              <div className="mt-1">
                <PasswordInput
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
              </div>
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-700">Skills (comma separated)</label>
            <input
              className="input-field mt-1"
              placeholder="React, Node.js, PostgreSQL"
              value={form.skills}
              onChange={(e) => setForm({ ...form, skills: e.target.value })}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-700">Experience Summary</label>
            <textarea
              rows={2}
              className="input-field mt-1"
              value={form.experienceSummary}
              onChange={(e) => setForm({ ...form, experienceSummary: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Create User
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
