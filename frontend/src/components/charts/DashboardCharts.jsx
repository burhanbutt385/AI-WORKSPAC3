import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
  Legend,
} from 'recharts';

const PIE_COLORS = ['#64748b', '#0ea5e9', '#4f46e5', '#a855f7', '#f59e0b', '#10b981', '#ef4444'];

export function ProjectProgressChart({ data = [] }) {
  return (
    <div className="card p-5">
      <h3 className="text-sm font-semibold text-slate-900">Project Progress (%)</h3>
      <div className="mt-4 h-64">
        {data.length === 0 ? (
          <p className="py-20 text-center text-xs text-slate-400">No project progress data available.</p>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 16, left: -12, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="progress" name="Progress %" fill="#4f46e5" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

export function TeamPerformanceChart({ data = [] }) {
  return (
    <div className="card p-5">
      <h3 className="text-sm font-semibold text-slate-900">Team Performance (Tickets)</h3>
      <div className="mt-4 h-64">
        {data.length === 0 ? (
          <p className="py-20 text-center text-xs text-slate-400">No team performance records yet.</p>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 16, left: -12, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="completed" name="Completed" fill="#10b981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="inProgress" name="In Progress" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

export function TicketStatusChart({ data = [] }) {
  const nonZero = data.filter((d) => d.count > 0);
  return (
    <div className="card p-5">
      <h3 className="text-sm font-semibold text-slate-900">Ticket Status Distribution</h3>
      <div className="mt-4 h-64">
        {nonZero.length === 0 ? (
          <p className="py-20 text-center text-xs text-slate-400">No tickets logged yet.</p>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={nonZero} dataKey="count" nameKey="status" cx="50%" cy="50%" outerRadius={80} label>
                {nonZero.map((entry, idx) => (
                  <Cell key={entry.status} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
