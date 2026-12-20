import { ArrowRight, Calendar, User } from 'lucide-react';
import { Badge } from '../common/Badge.jsx';
import { formatDate, isOverdue } from '../../utils/formatters.js';

const KANBAN_COLUMNS = [
  { key: 'BACKLOG', label: 'Backlog' },
  { key: 'TODO', label: 'To Do' },
  { key: 'IN_PROGRESS', label: 'In Progress' },
  { key: 'IN_REVIEW', label: 'In Review' },
  { key: 'DONE', label: 'Done' },
];

export function KanbanBoard({ tickets = [], onMoveTicket, onOpenTicket, canMoveToStatus }) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3 xl:grid-cols-5">
      {KANBAN_COLUMNS.map((col, colIndex) => {
        const colTickets = tickets.filter((t) => t.status === col.key);
        const nextCol = KANBAN_COLUMNS[colIndex + 1];

        return (
          <div key={col.key} className="flex min-w-0 flex-col rounded-xl border border-slate-200 bg-slate-100/70 p-3">
            <div className="mb-3 flex items-center justify-between">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-700">{col.label}</h4>
              <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-slate-600 shadow-sm">
                {colTickets.length}
              </span>
            </div>

            <div className="space-y-2.5">
              {colTickets.length === 0 ? (
                <p className="rounded-lg border border-dashed border-slate-300 py-6 text-center text-xs text-slate-400">
                  Empty
                </p>
              ) : (
                colTickets.map((ticket) => {
                  const overdue = isOverdue(ticket.deadline, ticket.status);
                  const canAdvance = nextCol && (!canMoveToStatus || canMoveToStatus(ticket, nextCol.key));

                  return (
                    <div
                      key={ticket.id}
                      className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm transition hover:border-brand-300"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenTicket(ticket)}
                          className="min-w-0 break-words text-left text-sm font-medium text-slate-900 hover:text-brand-600"
                        >
                          {ticket.title}
                        </button>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        <Badge value={ticket.priority} />
                        <Badge value={ticket.ticket_type} />
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2 text-[11px] text-slate-500">
                        <span className="inline-flex min-w-0 items-center gap-1">
                          <User className="h-3 w-3 shrink-0" />
                          <span className="truncate">{ticket.assignee?.full_name || 'Unassigned'}</span>
                        </span>
                        {ticket.deadline && (
                          <span
                            className={`inline-flex shrink-0 items-center gap-1 ${
                              overdue ? 'font-semibold text-rose-600' : ''
                            }`}
                          >
                            <Calendar className="h-3 w-3" />
                            {formatDate(ticket.deadline)}
                          </span>
                        )}
                      </div>

                      {canAdvance && (
                        <button
                          type="button"
                          onClick={() => onMoveTicket(ticket, nextCol.key)}
                          className="mt-2.5 flex w-full items-center justify-center gap-1 rounded-md border border-slate-200 bg-slate-50 py-1 text-xs font-medium text-slate-700 hover:bg-brand-50 hover:text-brand-700"
                        >
                          Move to {nextCol.label}
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
