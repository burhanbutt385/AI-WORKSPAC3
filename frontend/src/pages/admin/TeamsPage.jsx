import { useCallback, useEffect, useState } from 'react';
import { Plus, UserPlus, Trash2 } from 'lucide-react';
import { teamService } from '../../services/teamService.js';
import { Badge } from '../../components/common/Badge.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { ROLES } from '../../utils/permissions.js';
import { extractErrorMessage } from '../../utils/formatters.js';
import { LoadingState } from '../../components/common/LoadingState.jsx';
import { Toast } from '../../components/common/Toast.jsx';

export function TeamsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === ROLES.ADMIN;
  const [teams, setTeams] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [memberTeam, setMemberTeam] = useState(null);
  const [selectedDevId, setSelectedDevId] = useState('');

  const [form, setForm] = useState({
    name: '',
    specialization: '',
    description: '',
    teamHeadId: '',
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [teamsRes, usersRes] = await Promise.all([
        teamService.listTeams({ limit: 50 }),
        teamService.listUsers({ limit: 100 }),
      ]);
      setTeams(teamsRes.data || []);
      setUsers(usersRes.data || []);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const teamHeads = users.filter((u) => u.role === ROLES.TEAM_HEAD || u.role === ROLES.ADMIN);
  const developers = users.filter((u) => u.role === ROLES.DEVELOPER || u.role === ROLES.TEAM_HEAD);

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await teamService.createTeam({
        ...form,
        teamHeadId: form.teamHeadId || null,
      });
      setCreateOpen(false);
      setForm({ name: '', specialization: '', description: '', teamHeadId: '' });
      loadData();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!memberTeam || !selectedDevId) return;
    try {
      await teamService.addMember(memberTeam.id, selectedDevId);
      setMemberTeam(null);
      setSelectedDevId('');
      loadData();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleRemoveMember = async (teamId, devId) => {
    try {
      await teamService.removeMember(teamId, devId);
      loadData();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Development Teams &amp; Workload</h1>
          <p className="text-sm text-slate-500">Configurable engineering teams, team heads, and developer assignments</p>
        </div>
        {isAdmin && (
          <button type="button" onClick={() => setCreateOpen(true)} className="btn-primary">
            <Plus className="h-4 w-4" />
            Create Team
          </button>
        )}
      </div>

      {error && <Toast type="error">{error}</Toast>}

      {loading ? (
        <LoadingState message="Loading teams..." />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {teams.map((team) => (
            <div key={team.id} className="card flex flex-col justify-between p-5">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold text-slate-900">{team.name}</h3>
                    <p className="text-xs font-medium text-brand-600">{team.specialization}</p>
                  </div>
                  <Badge value={team.status} />
                </div>
                <p className="mt-2 text-xs text-slate-600">{team.description || 'No description provided.'}</p>

                <div className="mt-4 rounded-lg bg-slate-50 p-3 text-xs">
                  <p className="text-slate-500">
                    Team Head: <span className="font-semibold text-slate-800">{team.team_head?.full_name || 'Unassigned'}</span>
                  </p>
                  <p className="mt-1 text-slate-500">
                    Open Tickets: <span className="font-semibold text-slate-800">{team.workload?.openTickets ?? 0}</span> | Est. Hours:{' '}
                    <span className="font-semibold text-slate-800">{team.workload?.estimatedHours ?? 0}h</span>
                  </p>
                </div>

                <div className="mt-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Members ({team.members?.length || 0})
                    </p>
                    {(isAdmin || team.team_head_id === user?.id) && (
                      <button
                        type="button"
                        onClick={() => setMemberTeam(team)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:underline"
                      >
                        <UserPlus className="h-3.5 w-3.5" />
                        Add
                      </button>
                    )}
                  </div>
                  <div className="mt-2 space-y-1.5">
                    {(team.members || []).length === 0 ? (
                      <p className="text-xs text-slate-400">No members assigned.</p>
                    ) : (
                      team.members.map((m) => (
                        <div key={m.id} className="flex items-center justify-between rounded border border-slate-100 px-2.5 py-1.5 text-xs">
                          <div>
                            <p className="font-medium text-slate-800">{m.full_name}</p>
                            <p className="text-[11px] text-slate-400">{(m.skills || []).join(', ')}</p>
                          </div>
                          {(isAdmin || team.team_head_id === user?.id) && (
                            <button
                              type="button"
                              onClick={() => handleRemoveMember(team.id, m.id)}
                              className="text-slate-400 hover:text-rose-600"
                              aria-label="Remove member"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="Create Development Team">
        <form onSubmit={handleCreateTeam} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-slate-700">Team Name</label>
            <input
              required
              className="input-field mt-1"
              placeholder="e.g. Full Stack Team"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-700">Specialization</label>
            <input
              required
              className="input-field mt-1"
              placeholder="e.g. React, Node.js, PostgreSQL"
              value={form.specialization}
              onChange={(e) => setForm({ ...form, specialization: e.target.value })}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-700">Assign Team Head</label>
            <select
              className="input-field mt-1"
              value={form.teamHeadId}
              onChange={(e) => setForm({ ...form, teamHeadId: e.target.value })}
            >
              <option value="">Select Team Head (Optional)</option>
              {teamHeads.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.full_name} ({u.role})
                </option>
              ))}
            </select>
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
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setCreateOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Save Team
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={Boolean(memberTeam)} onClose={() => setMemberTeam(null)} title={`Add Member to ${memberTeam?.name || ''}`}>
        <form onSubmit={handleAddMember} className="space-y-4">
          <select
            required
            className="input-field"
            value={selectedDevId}
            onChange={(e) => setSelectedDevId(e.target.value)}
          >
            <option value="">Select Developer...</option>
            {developers.map((d) => (
              <option key={d.id} value={d.id}>
                {d.full_name} — {(d.skills || []).join(', ')}
              </option>
            ))}
          </select>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setMemberTeam(null)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Add to Team
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
