import { getStatusBadgeClass } from '../../utils/statusColors.js';

export function Badge({ value, label = null, className = '' }) {
  const display = label || String(value || '').replace(/_/g, ' ');
  return (
    <span
      className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${getStatusBadgeClass(value)} ${className}`}
    >
      {display}
    </span>
  );
}
