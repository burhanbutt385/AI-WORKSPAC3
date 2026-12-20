import { getSupabaseAdmin } from '../config/supabase.js';
import { ROLES } from '../constants/roles.js';
import { PROJECT_STATUSES, REQUIREMENT_STATUSES, TICKET_STATUSES } from '../constants/statuses.js';
import { ProjectModel } from '../models/ProjectModel.js';
import { TeamModel } from '../models/TeamModel.js';

/**
 * Generates real-time role-scoped analytics and report datasets from Supabase PostgreSQL.
 */
class ReportServiceClass {
  async getDashboardStats(user) {
    const supabase = getSupabaseAdmin();
    const companyId = user.company_id;
    const today = new Date().toISOString().slice(0, 10);

    const accessibleProjectIds = await ProjectModel.getAccessibleProjectIds(user);

    let projQuery = supabase
      .from('projects')
      .select('id, name, status, priority, deadline, progress_percentage, client_id, updated_at')
      .eq('company_id', companyId);
    if (accessibleProjectIds !== null) {
      if (accessibleProjectIds.length === 0) {
        return this.emptyDashboard(user.role);
      }
      projQuery = projQuery.in('id', accessibleProjectIds);
    }

    let ticketQuery = supabase
      .from('tickets')
      .select('id, title, status, priority, deadline, project_id, team_id, assigned_to, estimated_hours, actual_hours, updated_at')
      .eq('company_id', companyId);
    if (accessibleProjectIds !== null) {
      ticketQuery = ticketQuery.in('project_id', accessibleProjectIds);
    }

    const [
      { data: projects },
      { data: tickets },
      { data: clients },
      { data: teams },
      { data: developers },
      { data: requirements },
      { data: reviews },
      { data: activities },
    ] = await Promise.all([
      projQuery,
      ticketQuery,
      supabase.from('clients').select('id, status').eq('company_id', companyId),
      supabase.from('teams').select('id, name, specialization, team_head_id').eq('company_id', companyId),
      supabase.from('profiles').select('id, full_name, role, status').eq('company_id', companyId).eq('role', ROLES.DEVELOPER),
      supabase.from('requirements').select('id, status, client_id').eq('company_id', companyId),
      supabase.from('reviews').select('id, decision, review_level, ticket_id').eq('company_id', companyId),
      supabase
        .from('activity_logs')
        .select('id, action, entity_type, details, created_at, actor:profiles!activity_logs_actor_id_fkey(id, full_name, role)')
        .eq('company_id', companyId)
        .order('created_at', { ascending: false })
        .limit(12),
    ]);

    const projectList = projects || [];
    const ticketList = tickets || [];
    const reqList =
      user.role === ROLES.CLIENT
        ? (requirements || []).filter((r) => r.client_id === user.client_id)
        : requirements || [];

    const activeProjects = projectList.filter((p) => p.status === PROJECT_STATUSES.ACTIVE).length;
    const completedProjects = projectList.filter((p) => p.status === PROJECT_STATUSES.COMPLETED).length;
    const delayedProjects = projectList.filter(
      (p) => p.deadline && p.deadline < today && ![PROJECT_STATUSES.COMPLETED, PROJECT_STATUSES.CANCELLED].includes(p.status)
    ).length;

    const completedTickets = ticketList.filter((t) => t.status === TICKET_STATUSES.DONE).length;
    const inProgressTickets = ticketList.filter((t) => t.status === TICKET_STATUSES.IN_PROGRESS).length;
    const overdueTickets = ticketList.filter(
      (t) => t.deadline && t.deadline < today && t.status !== TICKET_STATUSES.DONE
    ).length;

    const pendingRequirements = reqList.filter((r) =>
      [REQUIREMENT_STATUSES.SUBMITTED, REQUIREMENT_STATUSES.UNDER_REVIEW, REQUIREMENT_STATUSES.NEEDS_CLARIFICATION].includes(r.status)
    ).length;

    const pendingReviews = (reviews || []).filter((r) => r.decision === 'PENDING');
    const pendingMilestones = projectList.filter((p) => p.status === PROJECT_STATUSES.UNDER_REVIEW).length;

    const ticketStatusDistribution = Object.values(TICKET_STATUSES).map((status) => ({
      status,
      count: ticketList.filter((t) => t.status === status).length,
    }));

    const projectProgressChart = projectList.slice(0, 8).map((p) => ({
      id: p.id,
      name: p.name,
      progress: Number(p.progress_percentage || 0),
      status: p.status,
      deadline: p.deadline,
    }));

    const teamPerformanceChart = (teams || []).map((team) => {
      const teamTickets = ticketList.filter((t) => t.team_id === team.id);
      const done = teamTickets.filter((t) => t.status === TICKET_STATUSES.DONE).length;
      const inProg = teamTickets.filter((t) => t.status === TICKET_STATUSES.IN_PROGRESS).length;
      return {
        teamId: team.id,
        name: team.name,
        total: teamTickets.length,
        completed: done,
        inProgress: inProg,
        completionRate: teamTickets.length ? Math.round((done / teamTickets.length) * 100) : 0,
      };
    });

    const upcomingDeadlines = ticketList
      .filter((t) => t.deadline && t.status !== TICKET_STATUSES.DONE)
      .sort((a, b) => a.deadline.localeCompare(b.deadline))
      .slice(0, 8);

    const myTickets =
      user.role === ROLES.DEVELOPER
        ? ticketList.filter((t) => t.assigned_to === user.id)
        : [];

    const teamHeadIds =
      user.role === ROLES.TEAM_HEAD ? await TeamModel.getTeamIdsForUser(user.id, companyId) : [];

    return {
      summary: {
        totalClients: user.role === ROLES.CLIENT ? 1 : (clients || []).length,
        totalProjects: projectList.length,
        activeProjects,
        completedProjects,
        delayedProjects,
        totalTeams: user.role === ROLES.CLIENT ? 0 : (teams || []).length,
        totalDevelopers: user.role === ROLES.CLIENT ? 0 : (developers || []).length,
        pendingRequirements,
        pendingApprovals: pendingReviews.length + pendingMilestones,
        totalTickets: ticketList.length,
        completedTickets,
        inProgressTickets,
        overdueTickets,
        myAssignedTickets: myTickets.length,
        myTeamCount: teamHeadIds.length,
      },
      charts: {
        projectProgress: projectProgressChart,
        teamPerformance: user.role === ROLES.CLIENT ? [] : teamPerformanceChart,
        ticketStatusDistribution,
      },
      upcomingDeadlines,
      pendingApprovalsList: user.role === ROLES.CLIENT ? [] : pendingReviews.slice(0, 8),
      recentActivities: user.role === ROLES.CLIENT ? [] : activities || [],
      recentProjectUpdates: projectList
        .slice()
        .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
        .slice(0, 6),
    };
  }

  emptyDashboard() {
    return {
      summary: {
        totalClients: 0,
        totalProjects: 0,
        activeProjects: 0,
        completedProjects: 0,
        delayedProjects: 0,
        totalTeams: 0,
        totalDevelopers: 0,
        pendingRequirements: 0,
        pendingApprovals: 0,
        totalTickets: 0,
        completedTickets: 0,
        inProgressTickets: 0,
        overdueTickets: 0,
      },
      charts: { projectProgress: [], teamPerformance: [], ticketStatusDistribution: [] },
      upcomingDeadlines: [],
      pendingApprovalsList: [],
      recentActivities: [],
      recentProjectUpdates: [],
    };
  }

  async getExportRows(user, reportType) {
    const dashboard = await this.getDashboardStats(user);
    if (reportType === 'teams') {
      return dashboard.charts.teamPerformance;
    }
    if (reportType === 'deadlines') {
      return dashboard.upcomingDeadlines;
    }
    return dashboard.charts.projectProgress;
  }
}

export const ReportService = new ReportServiceClass();
