import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { getHomePathForRole } from '../../utils/permissions.js';

export function UnauthorizedPage() {
  const { user } = useAuth();
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-6 text-center">
      <ShieldAlert className="h-12 w-12 text-rose-500" />
      <h1 className="mt-4 text-xl font-bold text-slate-900">Access Denied</h1>
      <p className="mt-1 text-sm text-slate-600">
        Your role ({user?.role || 'Guest'}) does not have permission to access this view.
      </p>
      <Link to={getHomePathForRole(user?.role)} className="btn-primary mt-5">
        Return to My Dashboard
      </Link>
    </div>
  );
}
