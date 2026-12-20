import { Bot, ClipboardList, FolderKanban, LayoutDashboard, Ticket } from 'lucide-react';
import { BaseDashboardLayout } from './BaseDashboardLayout.jsx';

const DEVELOPER_NAV = [
  { to: '/developer', label: 'My Workspace', icon: LayoutDashboard, end: true },
  { to: '/developer/tickets', label: 'My Tickets & Kanban', icon: Ticket },
  { to: '/developer/projects', label: 'Assigned Projects', icon: FolderKanban },
  { to: '/developer/progress', label: 'Daily Progress', icon: ClipboardList },
  { to: '/developer/ai', label: 'Gemini Dev Assistant', icon: Bot },
];

export function DeveloperLayout() {
  return <BaseDashboardLayout navItems={DEVELOPER_NAV} roleLabel="Developer Workspace" />;
}
