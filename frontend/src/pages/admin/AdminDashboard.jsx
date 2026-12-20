import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Briefcase,
  CheckCircle2,
  Clock,
  FileText,
  FolderKanban,
  Ticket,
  Users,
  UsersRound,
} from 'lucide-react';
import { reportService } from '../../services/reportService.js';
import { StatCard } from '../../components/common/StatCard.jsx';
import { Badge } from '../../components/common/Badge.jsx';
import {
  ProjectProgressChart,
  TeamPerformanceChart,
  TicketStatusChart,
} from '../../components/charts/DashboardCharts.jsx';
import { formatDate, formatDateTime, extractErrorMessage } from '../../utils/formatters.js';
import { LoadingState } from '../../components/common/LoadingState.jsx';

export function AdminDashboard() {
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

  if (loading) return <LoadingState message="Loading organization metrics..." />;
  if (error) return <div role="alert" className="alert alert-error p-4">{error}</div>;

  const s = data?.summary || {};

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Organization Admin Dashboard</h1>
        <p className="text-sm text-slate-500">Live metrics across clients, projects, teams, tickets, and approvals</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
        <StatCard title="Total Clients" value={s.totalClients} icon={Briefcase} />
        <StatCard title="Total Projects" value={s.totalProjects} icon={FolderKanban} />
        <StatCard title="Active Projects" value={s.activeProjects} icon={Clock} tone="indigo" />
        <StatCard title="Completed Projects" value={s.completedProjects} icon={CheckCircle2} tone="emerald" />
        <StatCard title="Delayed Projects" value={s.delayedProjects} icon={AlertTriangle} tone="rose" />
        <StatCard title="Total Teams" value={s.totalTeams} icon={UsersRound} />
        <StatCard title="Total Developers" value={s.totalDevelopers} icon={Users} />
        <StatCard title="Pending Requirements" value={s.pendingRequirements} icon={FileText} tone="amber" />
        <StatCard title="Pending Approvals" value={s.pendingApprovals} icon={CheckCircle2} tone="amber" />
        <StatCard title="Total Tickets" value={s.totalTickets} icon={Ticket} />
        <StatCard title="Completed Tickets" value={s.completedTickets} icon={CheckCircle2} tone="emerald" />
        <StatCard title="In-Progress Tickets" value={s.inProgressTickets} icon={Clock} tone="indigo" />
        <StatCard title="Overdue Tickets" value={s.overdueTickets} icon={AlertTriangle} tone="rose" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <ProjectProgressChart data={data?.charts?.projectProgress} />
        <TeamPerformanceChart data={data?.charts?.teamPerformance} />
        <TicketStatusChart data={data?.charts?.ticketStatusDistribution} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-slate-900">Upcoming Ticket Deadlines</h3>
          <div className="mt-3 divide-y divide-slate-100">
            {(data?.upcomingDeadlines || []).length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">No upcoming deadlines.</p>
            ) : (
              data.upcomingDeadlines.map((t) => (
                <div key={t.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <div className="min-w-0 break-words">
                    <p className="font-medium text-slate-800">{t.title}</p>
                    <p className="text-xs text-slate-500">Due {formatDate(t.deadline)}</p>
                  </div>
                  <Badge value={t.priority} />
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card p-5">
          <h3 className="text-sm font-semibold text-slate-900">Recent Activities</h3>
          <div className="mt-3 divide-y divide-slate-100">
            {(data?.recentActivities || []).length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">No recent activity logged.</p>
            ) : (
              data.recentActivities.map((act) => (
                <div key={act.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                  <div className="min-w-0 break-words">
                    <p className="font-medium text-slate-800">
                      {act.actor?.full_name || 'System'} — {act.action.replace(/_/g, ' ')}
                    </p>
                    <p className="text-slate-500">{act.entity_type}</p>
                  </div>
                  <span className="text-slate-400">{formatDateTime(act.created_at)}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-slate-900">Pending Approvals</h3>
          <div className="mt-3 divide-y divide-slate-100">
            {(data?.pendingApprovalsList || []).length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">No pending review approvals.</p>
            ) : (
              data.pendingApprovalsList.map((rev) => (
                <div key={rev.id} className="flex items-center justify-between py-2.5 text-xs">
                  <span>Review Level {rev.review_level} — Ticket {rev.ticket_id?.slice(0, 8)}</span>
                  <Badge value={rev.decision} />
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card p-5">
          <h3 className="text-sm font-semibold text-slate-900">Recent Project Updates</h3>
          <div className="mt-3 divide-y divide-slate-100">
            {(data?.recentProjectUpdates || []).length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">No project updates yet.</p>
            ) : (
              data.recentProjectUpdates.map((proj) => (
                <div key={proj.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                  <div className="min-w-0 break-words">
                    <p className="font-medium text-slate-800">{proj.name}</p>
                    <p className="text-slate-500">Progress: {proj.progress_percentage}%</p>
                  </div>
                  <Badge value={proj.status} />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
