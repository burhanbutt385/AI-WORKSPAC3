import { Bot, FilePlus2, FolderKanban, GitPullRequest, LayoutDashboard } from 'lucide-react';
import { BaseDashboardLayout } from './BaseDashboardLayout.jsx';

const CLIENT_NAV = [
  { to: '/client', label: 'Client Portal', icon: LayoutDashboard, end: true },
  { to: '/client/projects', label: 'My Projects', icon: FolderKanban },
  { to: '/client/requirements', label: 'Requirements', icon: FilePlus2 },
  { to: '/client/change-requests', label: 'Change Requests', icon: GitPullRequest },
  { to: '/client/ai', label: 'AI Project Assistant', icon: Bot },
];

export function ClientLayout() {
  return <BaseDashboardLayout navItems={CLIENT_NAV} roleLabel="Client Portal" />;
}
