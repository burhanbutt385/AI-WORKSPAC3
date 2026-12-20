import { forwardRef, useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';

/**
 * Presentation-only password field: lock icon + show/hide toggle.
 * Forwards all props/ref to the underlying <input>, so react-hook-form
 * `register()` and controlled usage behave exactly as with a plain input.
 */
export const PasswordInput = forwardRef(function PasswordInput({ className = '', ...props }, ref) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <input
        ref={ref}
        {...props}
        type={visible ? 'text' : 'password'}
        className={`input-field pl-9 pr-10 ${className}`}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        className="absolute right-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
      >
        {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
});
