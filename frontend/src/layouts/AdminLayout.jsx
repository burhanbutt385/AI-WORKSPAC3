import {
  Activity,
  BarChart3,
  Bot,
  Briefcase,
  Building2,
  FolderKanban,
  LayoutDashboard,
  Settings,
  Ticket,
  Users,
  UsersRound,
} from 'lucide-react';
import { BaseDashboardLayout } from './BaseDashboardLayout.jsx';

const ADMIN_NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/users', label: 'Users & Roles', icon: Users },
  { to: '/admin/teams', label: 'Teams', icon: UsersRound },
  { to: '/admin/clients', label: 'Clients', icon: Briefcase },
  { to: '/admin/projects', label: 'Projects', icon: FolderKanban },
  { to: '/admin/tickets', label: 'Tickets & Kanban', icon: Ticket },
  { to: '/admin/reports', label: 'Analytics & Reports', icon: BarChart3 },
  { to: '/admin/ai', label: 'Gemini AI Assistant', icon: Bot },
  { to: '/admin/activity-logs', label: 'Activity Logs', icon: Activity },
  { to: '/admin/settings', label: 'Company Settings', icon: Settings },
  { to: '/admin/company', label: 'Organization', icon: Building2 },
];

export function AdminLayout() {
  return <BaseDashboardLayout navItems={ADMIN_NAV} roleLabel="Admin Control" />;
}
