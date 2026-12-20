import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, FileText, FolderKanban, Ticket } from 'lucide-react';
import { reportService } from '../../services/reportService.js';
import { StatCard } from '../../components/common/StatCard.jsx';
import { ProjectProgressChart, TeamPerformanceChart } from '../../components/charts/DashboardCharts.jsx';
import { Badge } from '../../components/common/Badge.jsx';
import { extractErrorMessage, formatDate } from '../../utils/formatters.js';

export function ManagerDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    reportService
      .getDashboard()
      .then(setData)
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-sm text-slate-500">Loading manager dashboard...</p>;
  if (error) return <div role="alert" className="alert alert-error p-4">{error}</div>;

  const s = data?.summary || {};

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Project Manager Dashboard</h1>
        <p className="text-sm text-slate-500">Requirements intake, project delivery progress, and team velocity</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard title="Active Projects" value={s.activeProjects} icon={FolderKanban} tone="indigo" />
        <StatCard title="Pending Requirements" value={s.pendingRequirements} icon={FileText} tone="amber" />
        <StatCard title="Pending Approvals" value={s.pendingApprovals} icon={CheckCircle2} tone="amber" />
        <StatCard title="In-Progress Tickets" value={s.inProgressTickets} icon={Ticket} />
        <StatCard title="Overdue Tickets" value={s.overdueTickets} icon={AlertTriangle} tone="rose" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ProjectProgressChart data={data?.charts?.projectProgress} />
        <TeamPerformanceChart data={data?.charts?.teamPerformance} />
      </div>

      <div className="card p-5">
        <h3 className="text-sm font-semibold text-slate-900">Upcoming Deadlines</h3>
        <div className="mt-3 divide-y divide-slate-100">
          {(data?.upcomingDeadlines || []).length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-400">No upcoming ticket deadlines.</p>
          ) : (
            data.upcomingDeadlines.map((t) => (
              <div key={t.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <div className="min-w-0 break-words">
                  <p className="font-medium text-slate-800">{t.title}</p>
                  <p className="text-xs text-slate-500">Due {formatDate(t.deadline)}</p>
                </div>
                <Badge value={t.status} />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
