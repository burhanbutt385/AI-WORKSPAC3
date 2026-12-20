import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';

const VARIANTS = {
  success: { icon: CheckCircle2, box: 'border-emerald-200 bg-emerald-50 text-emerald-800', iconColor: 'text-emerald-600' },
  error: { icon: XCircle, box: 'border-rose-200 bg-rose-50 text-rose-800', iconColor: 'text-rose-600' },
  warning: { icon: AlertTriangle, box: 'border-amber-200 bg-amber-50 text-amber-800', iconColor: 'text-amber-600' },
  info: { icon: Info, box: 'border-sky-200 bg-sky-50 text-sky-800', iconColor: 'text-sky-600' },
};

// Single fixed container (top-right, above modals/sidebar/navbar); toasts stack inside it.
let host = null;
function getHost() {
  if (!host || !host.isConnected) {
    host = document.createElement('div');
    host.className = 'toast-host';
    document.body.appendChild(host);
  }
  return host;
}

/**
 * Presentation-only toast. Render it exactly where an inline banner was used,
 * e.g. {error && <Toast type="error">{error}</Toast>}. It appears top-right,
 * auto-dismisses after `duration` ms, and can be closed manually. Parent state
 * and triggers are untouched.
 */
export function Toast({ type = 'info', children, duration = 4000 }) {
  const [visible, setVisible] = useState(true);
  const variant = VARIANTS[type] || VARIANTS.info;
  const Icon = variant.icon;

  useEffect(() => {
    setVisible(true);
    const timer = setTimeout(() => setVisible(false), duration);
    return () => clearTimeout(timer);
  }, [children, duration]);

  if (!visible || typeof document === 'undefined') return null;

  return createPortal(
    <div
      role={type === 'error' || type === 'warning' ? 'alert' : 'status'}
      className={`toast pointer-events-auto flex w-full items-start gap-2.5 rounded-lg border px-3.5 py-3 text-sm shadow-lg ${variant.box}`}
    >
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${variant.iconColor}`} />
      <div className="min-w-0 flex-1 break-words leading-snug">{children}</div>
      <button
        type="button"
        onClick={() => setVisible(false)}
        aria-label="Dismiss notification"
        className="-mr-1 shrink-0 rounded p-0.5 opacity-60 transition hover:bg-black/5 hover:opacity-100"
      >
        <X className="h-4 w-4" />
      </button>
    </div>,
    getHost()
  );
}
