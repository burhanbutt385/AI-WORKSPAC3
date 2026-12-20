import { Loader2 } from 'lucide-react';

export function LoadingState({ message = 'Loading...', className = '' }) {
  return (
    <div
      role="status"
      className={`flex items-center justify-center gap-2 py-10 text-sm text-slate-500 ${className}`}
    >
      <Loader2 className="h-4 w-4 animate-spin text-brand-600" />
      <span>{message}</span>
    </div>
  );
}
