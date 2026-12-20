import {
  BarChart3,
  Bot,
  Briefcase,
  CheckSquare,
  FileText,
  FolderKanban,
  GitPullRequest,
  LayoutDashboard,
  Ticket,
} from 'lucide-react';
import { BaseDashboardLayout } from './BaseDashboardLayout.jsx';

const MANAGER_NAV = [
  { to: '/manager', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/manager/clients', label: 'Clients', icon: Briefcase },
  { to: '/manager/requirements', label: 'Requirements', icon: FileText },
  { to: '/manager/projects', label: 'Projects', icon: FolderKanban },
  { to: '/manager/tickets', label: 'Tickets & Kanban', icon: Ticket },
  { to: '/manager/reviews', label: 'Final Approvals', icon: CheckSquare },
  { to: '/manager/change-requests', label: 'Change Requests', icon: GitPullRequest },
  { to: '/manager/reports', label: 'Reports', icon: BarChart3 },
  { to: '/manager/ai', label: 'Gemini AI Assistant', icon: Bot },
];

export function ManagerLayout() {
  return <BaseDashboardLayout navItems={MANAGER_NAV} roleLabel="Project Manager" />;
}
