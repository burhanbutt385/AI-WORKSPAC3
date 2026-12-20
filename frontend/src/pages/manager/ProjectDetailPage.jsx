import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { CheckCircle2, Plus } from 'lucide-react';
import { projectService } from '../../services/projectService.js';
import { Badge } from '../../components/common/Badge.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { ROLES } from '../../utils/permissions.js';
import { extractErrorMessage, formatDate } from '../../utils/formatters.js';

export function ProjectDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const canManage = [ROLES.ADMIN, ROLES.PROJECT_MANAGER].includes(user?.role);

  const [timeline, setTimeline] = useState(null);
  const [loading, setLoading] = useState(true);
  const [msOpen, setMsOpen] = useState(false);
  const [msForm, setMsForm] = useState({ title: '', description: '', dueDate: '' });
  const [error, setError] = useState('');

  const loadTimeline = useCallback(async () => {
    setLoading(true);
    try {
      const data = await projectService.getTimeline(id);
      setTimeline(data);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadTimeline();
  }, [loadTimeline]);

  const handleCreateMilestone = async (e) => {
    e.preventDefault();
    try {
      await projectService.createMilestone({
        projectId: id,
        title: msForm.title,
        description: msForm.description,
        dueDate: msForm.dueDate || null,
      });
      setMsOpen(false);
      setMsForm({ title: '', description: '', dueDate: '' });
      loadTimeline();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleApproveMilestone = async (milestoneId) => {
    try {
      await projectService.approveMilestone(milestoneId);
      loadTimeline();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  if (loading) return <p className="text-sm text-slate-500">Loading project timeline...</p>;
  if (error) return <div role="alert" className="alert alert-error p-4">{error}</div>;

  const project = timeline?.project;
  const progress = timeline?.progress || {};

  return (
    <div className="space-y-6">
      <div className="card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900">{project?.name}</h1>
            <p className="mt-1 text-sm text-slate-600">{project?.description}</p>
            <p className="mt-2 text-xs text-slate-500">
              Client: <span className="font-medium text-slate-800">{project?.client?.company_name}</span> | Manager:{' '}
              <span className="font-medium text-slate-800">{project?.manager?.full_name || 'Unassigned'}</span> | Deadline:{' '}
              <span className="font-medium text-slate-800">{formatDate(project?.deadline)}</span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge value={project?.priority} />
            <Badge value={project?.status} />
          </div>
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-600">
            <span>Calculated Ticket Progress ({progress.completedTickets}/{progress.totalTickets} Done)</span>
            <span>{progress.progressPercentage ?? 0}%</span>
          </div>
          <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
            <div className="h-full bg-brand-600" style={{ width: `${progress.progressPercentage ?? 0}%` }} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">Milestones</h3>
            {canManage && (
              <button type="button" onClick={() => setMsOpen(true)} className="btn-secondary px-2.5 py-1 text-xs">
                <Plus className="h-3.5 w-3.5" />
                Add Milestone
              </button>
            )}
          </div>
          <div className="mt-3 divide-y divide-slate-100">
            {(timeline?.milestones || []).length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">No milestones defined yet.</p>
            ) : (
              timeline.milestones.map((ms) => (
                <div key={ms.id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-medium text-slate-800">{ms.title}</p>
                    <p className="text-xs text-slate-500">Due {formatDate(ms.due_date)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge value={ms.status} />
                    {canManage && ms.status !== 'APPROVED' && (
                      <button
                        type="button"
                        onClick={() => handleApproveMilestone(ms.id)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 hover:underline"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Approve
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card p-5">
          <h3 className="text-sm font-semibold text-slate-900">Assigned Teams &amp; Tickets</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            {(project?.teams || []).map((t) => (
              <span key={t.id} className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
                {t.name}
              </span>
            ))}
          </div>
          <div className="mt-4 divide-y divide-slate-100">
            {(project?.tickets || []).slice(0, 8).map((t) => (
              <div key={t.id} className="flex items-center justify-between py-2 text-xs">
                <span className="font-medium text-slate-800">{t.title}</span>
                <Badge value={t.status} />
              </div>
            ))}
          </div>
        </div>
      </div>

      <Modal isOpen={msOpen} onClose={() => setMsOpen(false)} title="Create Project Milestone">
        <form onSubmit={handleCreateMilestone} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-slate-700">Milestone Title</label>
            <input
              required
              className="input-field mt-1"
              value={msForm.title}
              onChange={(e) => setMsForm({ ...msForm, title: e.target.value })}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-700">Due Date</label>
            <input
              type="date"
              className="input-field mt-1"
              value={msForm.dueDate}
              onChange={(e) => setMsForm({ ...msForm, dueDate: e.target.value })}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-700">Description</label>
            <textarea
              rows={2}
              className="input-field mt-1"
              value={msForm.description}
              onChange={(e) => setMsForm({ ...msForm, description: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setMsOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Save Milestone
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
