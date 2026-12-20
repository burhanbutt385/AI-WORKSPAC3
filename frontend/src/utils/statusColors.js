export const STATUS_BADGE_MAP = {
  ACTIVE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  INACTIVE: 'bg-slate-100 text-slate-600 border-slate-200',
  SUSPENDED: 'bg-rose-50 text-rose-700 border-rose-200',

  PLANNING: 'bg-slate-100 text-slate-700 border-slate-200',
  ON_HOLD: 'bg-amber-50 text-amber-700 border-amber-200',
  UNDER_REVIEW: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  COMPLETED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  CANCELLED: 'bg-rose-50 text-rose-700 border-rose-200',

  SUBMITTED: 'bg-sky-50 text-sky-700 border-sky-200',
  NEEDS_CLARIFICATION: 'bg-amber-50 text-amber-700 border-amber-200',
  APPROVED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  REJECTED: 'bg-rose-50 text-rose-700 border-rose-200',
  IMPLEMENTED: 'bg-teal-50 text-teal-700 border-teal-200',

  BACKLOG: 'bg-slate-100 text-slate-700 border-slate-200',
  TODO: 'bg-sky-50 text-sky-700 border-sky-200',
  IN_PROGRESS: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  IN_REVIEW: 'bg-purple-50 text-purple-700 border-purple-200',
  REVISION_REQUIRED: 'bg-amber-50 text-amber-700 border-amber-200',
  DONE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  BLOCKED: 'bg-rose-50 text-rose-700 border-rose-200',
  PENDING: 'bg-amber-50 text-amber-700 border-amber-200',

  LOW: 'bg-slate-100 text-slate-700 border-slate-200',
  MEDIUM: 'bg-sky-50 text-sky-700 border-sky-200',
  HIGH: 'bg-amber-50 text-amber-700 border-amber-200',
  CRITICAL: 'bg-rose-50 text-rose-700 border-rose-200',
};

export function getStatusBadgeClass(status) {
  return STATUS_BADGE_MAP[status] || 'bg-slate-100 text-slate-700 border-slate-200';
}
