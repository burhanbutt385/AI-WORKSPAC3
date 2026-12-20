import { Navigate, Route, Routes } from 'react-router-dom';
import { RoleRoute, HomeRedirect } from './RoleRoute.jsx';
import { ROLES } from '../utils/permissions.js';

import { LoginPage } from '../pages/auth/LoginPage.jsx';
import { UnauthorizedPage } from '../pages/auth/UnauthorizedPage.jsx';

import { AdminLayout } from '../layouts/AdminLayout.jsx';
import { ManagerLayout } from '../layouts/ManagerLayout.jsx';
import { TeamHeadLayout } from '../layouts/TeamHeadLayout.jsx';
import { DeveloperLayout } from '../layouts/DeveloperLayout.jsx';
import { ClientLayout } from '../layouts/ClientLayout.jsx';

import { AdminDashboard } from '../pages/admin/AdminDashboard.jsx';
import { UsersPage } from '../pages/admin/UsersPage.jsx';
import { TeamsPage } from '../pages/admin/TeamsPage.jsx';
import { ActivityLogsPage, SettingsPage } from '../pages/admin/SettingsPage.jsx';

import { ManagerDashboard } from '../pages/manager/ManagerDashboard.jsx';
import { ClientsPage } from '../pages/manager/ClientsPage.jsx';
import { RequirementsPage } from '../pages/manager/RequirementsPage.jsx';
import { ProjectsPage } from '../pages/manager/ProjectsPage.jsx';
import { ProjectDetailPage } from '../pages/manager/ProjectDetailPage.jsx';
import { ChangeRequestsPage } from '../pages/manager/ChangeRequestsPage.jsx';

import { TeamHeadDashboard } from '../pages/teamHead/TeamHeadDashboard.jsx';
import { TeamReviewsPage } from '../pages/teamHead/TeamReviewsPage.jsx';

import { DeveloperDashboard } from '../pages/developer/DeveloperDashboard.jsx';
import { TicketDetailPage } from '../pages/developer/TicketDetailPage.jsx';
import { ProgressReportPage } from '../pages/developer/ProgressReportPage.jsx';

import { ClientDashboard } from '../pages/client/ClientDashboard.jsx';

import { TicketsPage } from '../pages/shared/TicketsPage.jsx';
import { ReportsPage } from '../pages/shared/ReportsPage.jsx';
import { AiAssistantPage } from '../pages/shared/AiAssistantPage.jsx';
import { ProfilePage } from '../pages/shared/ProfilePage.jsx';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />

      {/* ADMIN */}
      <Route element={<RoleRoute allowedRoles={[ROLES.ADMIN]} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="teams" element={<TeamsPage />} />
          <Route path="clients" element={<ClientsPage />} />
          <Route path="projects" element={<ProjectsPage />} />
          <Route path="projects/:id" element={<ProjectDetailPage />} />
          <Route path="tickets" element={<TicketsPage />} />
          <Route path="tickets/:id" element={<TicketDetailPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="ai" element={<AiAssistantPage />} />
          <Route path="activity-logs" element={<ActivityLogsPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="company" element={<SettingsPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
      </Route>

      {/* PROJECT MANAGER */}
      <Route element={<RoleRoute allowedRoles={[ROLES.PROJECT_MANAGER]} />}>
        <Route path="/manager" element={<ManagerLayout />}>
          <Route index element={<ManagerDashboard />} />
          <Route path="clients" element={<ClientsPage />} />
          <Route path="requirements" element={<RequirementsPage />} />
          <Route path="projects" element={<ProjectsPage />} />
          <Route path="projects/:id" element={<ProjectDetailPage />} />
          <Route path="tickets" element={<TicketsPage />} />
          <Route path="tickets/:id" element={<TicketDetailPage />} />
          <Route path="reviews" element={<TeamReviewsPage />} />
          <Route path="change-requests" element={<ChangeRequestsPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="ai" element={<AiAssistantPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
      </Route>

      {/* TEAM HEAD */}
      <Route element={<RoleRoute allowedRoles={[ROLES.TEAM_HEAD]} />}>
        <Route path="/team-head" element={<TeamHeadLayout />}>
          <Route index element={<TeamHeadDashboard />} />
          <Route path="projects" element={<ProjectsPage />} />
          <Route path="projects/:id" element={<ProjectDetailPage />} />
          <Route path="tickets" element={<TicketsPage />} />
          <Route path="tickets/:id" element={<TicketDetailPage />} />
          <Route path="reviews" element={<TeamReviewsPage />} />
          <Route path="workload" element={<TeamsPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="ai" element={<AiAssistantPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
      </Route>

      {/* DEVELOPER */}
      <Route element={<RoleRoute allowedRoles={[ROLES.DEVELOPER]} />}>
        <Route path="/developer" element={<DeveloperLayout />}>
          <Route index element={<DeveloperDashboard />} />
          <Route path="tickets" element={<TicketsPage />} />
          <Route path="tickets/:id" element={<TicketDetailPage />} />
          <Route path="projects" element={<ProjectsPage />} />
          <Route path="projects/:id" element={<ProjectDetailPage />} />
          <Route path="progress" element={<ProgressReportPage />} />
          <Route path="ai" element={<AiAssistantPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
      </Route>

      {/* CLIENT */}
      <Route element={<RoleRoute allowedRoles={[ROLES.CLIENT]} />}>
        <Route path="/client" element={<ClientLayout />}>
          <Route index element={<ClientDashboard />} />
          <Route path="projects" element={<ProjectsPage />} />
          <Route path="projects/:id" element={<ProjectDetailPage />} />
          <Route path="requirements" element={<RequirementsPage />} />
          <Route path="change-requests" element={<ChangeRequestsPage />} />
          <Route path="ai" element={<AiAssistantPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
