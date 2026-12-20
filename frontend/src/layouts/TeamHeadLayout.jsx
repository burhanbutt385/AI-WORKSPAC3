import {
  BarChart3,
  Bot,
  CheckSquare,
  FolderKanban,
  LayoutDashboard,
  Ticket,
  UsersRound,
} from 'lucide-react';
import { BaseDashboardLayout } from './BaseDashboardLayout.jsx';

const TEAM_HEAD_NAV = [
  { to: '/team-head', label: 'Team Dashboard', icon: LayoutDashboard, end: true },
  { to: '/team-head/projects', label: 'Assigned Projects', icon: FolderKanban },
  { to: '/team-head/tickets', label: 'Team Tickets & Kanban', icon: Ticket },
  { to: '/team-head/reviews', label: 'Level 1 Reviews', icon: CheckSquare },
  { to: '/team-head/workload', label: 'Team & Workload', icon: UsersRound },
  { to: '/team-head/reports', label: 'Team Reports', icon: BarChart3 },
  { to: '/team-head/ai', label: 'Gemini AI Assistant', icon: Bot },
];

export function TeamHeadLayout() {
  return <BaseDashboardLayout navItems={TEAM_HEAD_NAV} roleLabel="Team Head" />;
}
