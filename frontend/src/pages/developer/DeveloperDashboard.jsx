import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Clock, Ticket } from 'lucide-react';
import { ticketService } from '../../services/ticketService.js';
import { useAuth } from '../../hooks/useAuth.js';
import { StatCard } from '../../components/common/StatCard.jsx';
import { Badge } from '../../components/common/Badge.jsx';
import { extractErrorMessage, formatDate, isOverdue } from '../../utils/formatters.js';

export function DeveloperDashboard() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    Promise.all([
      ticketService.list({ assignedTo: user.id, limit: 50 }),
      ticketService.listReviews({ limit: 20 }),
    ])
      .then(([tRes, rRes]) => {
        setTickets(tRes.data || []);
        setReviews((rRes.data || []).filter((r) => r.submitted_by === user.id));
      })
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [user]);

  if (loading) return <p className="text-sm text-slate-500">Loading developer workspace...</p>;
  if (error) return <div role="alert" className="alert alert-error p-4">{error}</div>;

  const pending = tickets.filter((t) => ['BACKLOG', 'TODO', 'REVISION_REQUIRED'].includes(t.status));
  const inProgress = tickets.filter((t) => t.status === 'IN_PROGRESS');
  const completed = tickets.filter((t) => t.status === 'DONE');
  const overdue = tickets.filter((t) => isOverdue(t.deadline, t.status));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Developer Workspace — {user?.full_name}</h1>
        <p className="text-sm text-slate-500">Assigned tickets, upcoming deadlines, daily progress, and review feedback</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Pending / To Do" value={pending.length} icon={Ticket} />
        <StatCard title="In Progress" value={inProgress.length} icon={Clock} tone="indigo" />
        <StatCard title="Overdue Tasks" value={overdue.length} icon={AlertTriangle} tone="rose" />
        <StatCard title="Completed" value={completed.length} icon={CheckCircle2} tone="emerald" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-slate-900">My Active Tickets</h3>
          <div className="mt-3 divide-y divide-slate-100">
            {tickets.filter((t) => t.status !== 'DONE').length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">No active tickets assigned.</p>
            ) : (
              tickets
                .filter((t) => t.status !== 'DONE')
                .map((t) => (
                  <div key={t.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                    <div className="min-w-0 break-words">
                      <Link to={`/developer/tickets/${t.id}`} className="font-medium text-brand-600 hover:underline">
                        {t.title}
                      </Link>
                      <p className="text-xs text-slate-500">
                        {t.project?.name} • Due {formatDate(t.deadline)}
                      </p>
                    </div>
                    <Badge value={t.status} />
                  </div>
                ))
            )}
          </div>
        </div>

        <div className="card p-5">
          <h3 className="text-sm font-semibold text-slate-900">Recent Review Feedback</h3>
          <div className="mt-3 divide-y divide-slate-100">
            {reviews.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">No review submissions yet.</p>
            ) : (
              reviews.slice(0, 8).map((r) => (
                <div key={r.id} className="py-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-800">{r.ticket?.title || 'Ticket'}</span>
                    <Badge value={r.decision} />
                  </div>
                  <p className="mt-1 text-slate-600">{r.comments || r.submission_notes || 'Awaiting reviewer comments.'}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
