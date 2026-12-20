import { useEffect, useState } from 'react';
import { CheckSquare, Clock, Ticket, UsersRound } from 'lucide-react';
import { reportService } from '../../services/reportService.js';
import { teamService } from '../../services/teamService.js';
import { StatCard } from '../../components/common/StatCard.jsx';
import { TeamPerformanceChart, TicketStatusChart } from '../../components/charts/DashboardCharts.jsx';
import { extractErrorMessage } from '../../utils/formatters.js';

export function TeamHeadDashboard() {
  const [data, setData] = useState(null);
  const [developers, setDevelopers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([reportService.getDashboard(), teamService.getDevelopersWorkload()])
      .then(([dash, devs]) => {
        setData(dash);
        setDevelopers(devs || []);
      })
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-sm text-slate-500">Loading team head dashboard...</p>;
  if (error) return <div role="alert" className="alert alert-error p-4">{error}</div>;

  const s = data?.summary || {};

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Team Head Dashboard</h1>
        <p className="text-sm text-slate-500">Ticket distribution, developer workload, and Level 1 review queue</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Assigned Teams" value={s.myTeamCount} icon={UsersRound} />
        <StatCard title="Total Team Tickets" value={s.totalTickets} icon={Ticket} tone="indigo" />
        <StatCard title="In Progress" value={s.inProgressTickets} icon={Clock} />
        <StatCard title="Pending Reviews" value={s.pendingApprovals} icon={CheckSquare} tone="amber" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <TeamPerformanceChart data={data?.charts?.teamPerformance} />
        <TicketStatusChart data={data?.charts?.ticketStatusDistribution} />
      </div>

      <div className="card p-5">
        <h3 className="text-sm font-semibold text-slate-900">Developer Workload Overview</h3>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {developers.map((dev) => (
            <div key={dev.id} className="rounded-lg border border-slate-200 p-3 text-xs">
              <p className="font-semibold text-slate-900">{dev.full_name}</p>
              <p className="text-slate-500">{(dev.skills || []).join(', ') || 'Generalist'}</p>
              <p className="mt-2 font-medium text-brand-700">
                Active Tickets: {dev.workload?.activeTickets ?? 0} | Est: {dev.workload?.estimatedHours ?? 0}h
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
