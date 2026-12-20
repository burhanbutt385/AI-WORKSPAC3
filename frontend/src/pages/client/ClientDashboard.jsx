import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, FilePlus2, FolderKanban, GitPullRequest } from 'lucide-react';
import { reportService } from '../../services/reportService.js';
import { projectService } from '../../services/projectService.js';
import { StatCard } from '../../components/common/StatCard.jsx';
import { Badge } from '../../components/common/Badge.jsx';
import { extractErrorMessage, formatDate } from '../../utils/formatters.js';

export function ClientDashboard() {
  const [dash, setDash] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([reportService.getDashboard(), projectService.list({ limit: 20 })])
      .then(([d, p]) => {
        setDash(d);
        setProjects(p.data || []);
      })
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-sm text-slate-500">Loading client portal...</p>;
  if (error) return <div role="alert" className="alert alert-error p-4">{error}</div>;

  const s = dash?.summary || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Client Project Portal</h1>
          <p className="text-sm text-slate-500">Track approved delivery progress, submit requirements, and request changes</p>
        </div>
        <div className="flex gap-2">
          <Link to="/client/requirements" className="btn-primary">
            <FilePlus2 className="h-4 w-4" />
            Submit Requirement
          </Link>
          <Link to="/client/change-requests" className="btn-secondary">
            <GitPullRequest className="h-4 w-4" />
            Change Request
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="My Projects" value={s.totalProjects} icon={FolderKanban} />
        <StatCard title="Active Projects" value={s.activeProjects} icon={FolderKanban} tone="indigo" />
        <StatCard title="Completed Projects" value={s.completedProjects} icon={CheckCircle2} tone="emerald" />
        <StatCard title="Pending Requirements" value={s.pendingRequirements} icon={FilePlus2} tone="amber" />
      </div>

      <div className="card p-5">
        <h3 className="text-sm font-semibold text-slate-900">My Software Projects</h3>
        <div className="mt-4 space-y-3">
          {projects.length === 0 ? (
            <p className="text-xs text-slate-500">No projects assigned to your client account yet.</p>
          ) : (
            projects.map((p) => (
              <div key={p.id} className="rounded-lg border border-slate-200 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link to={`/client/projects/${p.id}`} className="text-sm font-semibold text-brand-600 hover:underline">
                    {p.name}
                  </Link>
                  <Badge value={p.status} />
                </div>
                <p className="mt-1 text-xs text-slate-600">{p.description}</p>
                <div className="mt-3 flex items-center gap-3 text-xs text-slate-500">
                  <span>Progress: {p.progress_percentage || 0}%</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                    <div className="h-full bg-brand-600" style={{ width: `${p.progress_percentage || 0}%` }} />
                  </div>
                  <span>Deadline: {formatDate(p.deadline)}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
