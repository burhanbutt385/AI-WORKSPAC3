import { z } from 'zod';
import { getSupabaseAdmin } from '../config/supabase.js';
import { ProjectModel } from '../models/ProjectModel.js';
import { TeamModel } from '../models/TeamModel.js';
import { ROLES } from '../constants/roles.js';
import { TICKET_STATUSES } from '../constants/statuses.js';

const optionalUuidSchema = z.string().uuid().optional();

/**
 * Executes controlled, read-only database tool calls invoked by Gemini Function Calling.
 * Every call independently validates arguments and enforces user role, company_id, and project/client permissions.
 */
class AiToolExecutorClass {
  async execute(toolName, rawArgs = {}, user) {
    switch (toolName) {
      case 'getProjectSummary':
        return this.getProjectSummary(rawArgs, user);
      case 'getProjectTickets':
        return this.getProjectTickets(rawArgs, user);
      case 'getTeamWorkload':
        return this.getTeamWorkload(rawArgs, user);
      case 'getDeveloperTasks':
        return this.getDeveloperTasks(rawArgs, user);
      case 'getOverdueTickets':
        return this.getOverdueTickets(rawArgs, user);
      case 'getPendingApprovals':
        return this.getPendingApprovals(rawArgs, user);
      case 'getProjectRequirements':
        return this.getProjectRequirements(rawArgs, user);
      case 'getProjectProgress':
        return this.getProjectProgress(rawArgs, user);
      default:
        return { error: `Unknown tool: ${toolName}` };
    }
  }

  async resolveAuthorizedProjectIds(user, requestedProjectId = null) {
    const parsedId = requestedProjectId ? optionalUuidSchema.parse(requestedProjectId) : null;
    const accessibleIds = await ProjectModel.getAccessibleProjectIds(user);

    if (parsedId) {
      const project = await ProjectModel.findById(parsedId, { companyId: user.company_id });
      if (!project) return { error: 'Project not found in your company' };
      if (accessibleIds !== null && !accessibleIds.includes(parsedId)) {
        return { error: 'Access denied for this project' };
      }
      return { ids: [parsedId] };
    }

    return { ids: accessibleIds };
  }

  async getProjectSummary(rawArgs, user) {
    const { ids, error } = await this.resolveAuthorizedProjectIds(user, rawArgs?.projectId);
    if (error) return { error };
    if (ids !== null && ids.length === 0) return { projects: [] };

    const supabase = getSupabaseAdmin();
    let query = supabase
      .from('projects')
      .select('id, name, status, priority, start_date, deadline, progress_percentage')
      .eq('company_id', user.company_id)
      .limit(15);

    if (ids !== null) query = query.in('id', ids);
    const { data, error: dbErr } = await query;
    if (dbErr) return { error: dbErr.message };
    return { projects: data || [] };
  }

  async getProjectTickets(rawArgs, user) {
    const schema = z.object({
      projectId: z.string().uuid().optional(),
      status: z.enum(Object.values(TICKET_STATUSES)).optional(),
    });
    const parsed = schema.safeParse(rawArgs || {});
    if (!parsed.success) return { error: 'Invalid arguments for getProjectTickets' };

    const { ids, error } = await this.resolveAuthorizedProjectIds(user, parsed.data.projectId);
    if (error) return { error };
    if (ids !== null && ids.length === 0) return { tickets: [] };

    const supabase = getSupabaseAdmin();
    let query = supabase
      .from('tickets')
      .select('id, title, status, priority, ticket_type, deadline, estimated_hours, project_id, team_id, assigned_to')
      .eq('company_id', user.company_id)
      .limit(30);

    if (ids !== null) query = query.in('project_id', ids);
    if (parsed.data.status) query = query.eq('status', parsed.data.status);

    const { data, error: dbErr } = await query;
    if (dbErr) return { error: dbErr.message };
    return { tickets: data || [] };
  }

  async getTeamWorkload(_rawArgs, user) {
    if (user.role === ROLES.CLIENT) {
      return { error: 'Clients cannot view internal team workload' };
    }
    const supabase = getSupabaseAdmin();
    let teamFilterIds = null;
    if (user.role === ROLES.TEAM_HEAD || user.role === ROLES.DEVELOPER) {
      teamFilterIds = await TeamModel.getTeamIdsForUser(user.id, user.company_id);
      if (teamFilterIds.length === 0) return { teams: [] };
    }

    let query = supabase
      .from('teams')
      .select('id, name, specialization, status')
      .eq('company_id', user.company_id);
    if (teamFilterIds) query = query.in('id', teamFilterIds);

    const { data: teams } = await query;
    const { data: tickets } = await supabase
      .from('tickets')
      .select('team_id, status, estimated_hours')
      .eq('company_id', user.company_id)
      .neq('status', TICKET_STATUSES.DONE);

    const summary = (teams || []).map((team) => {
      const open = (tickets || []).filter((t) => t.team_id === team.id);
      return {
        ...team,
        openTicketCount: open.length,
        estimatedOpenHours: open.reduce((acc, t) => acc + Number(t.estimated_hours || 0), 0),
      };
    });

    return { teams: summary };
  }

  async getDeveloperTasks(rawArgs, user) {
    if (user.role === ROLES.CLIENT) {
      return { error: 'Clients cannot view individual developer task queues' };
    }

    const targetDevId =
      user.role === ROLES.DEVELOPER
        ? user.id
        : optionalUuidSchema.safeParse(rawArgs?.developerId).data || user.id;

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('tickets')
      .select('id, title, status, priority, deadline, estimated_hours, project_id')
      .eq('company_id', user.company_id)
      .eq('assigned_to', targetDevId)
      .limit(25);

    if (error) return { error: error.message };
    return { developerId: targetDevId, tasks: data || [] };
  }

  async getOverdueTickets(rawArgs, user) {
    const { ids, error } = await this.resolveAuthorizedProjectIds(user, rawArgs?.projectId);
    if (error) return { error };
    if (ids !== null && ids.length === 0) return { overdueTickets: [] };

    const today = new Date().toISOString().slice(0, 10);
    const supabase = getSupabaseAdmin();
    let query = supabase
      .from('tickets')
      .select('id, title, status, priority, deadline, project_id')
      .eq('company_id', user.company_id)
      .lt('deadline', today)
      .neq('status', TICKET_STATUSES.DONE)
      .limit(25);

    if (ids !== null) query = query.in('project_id', ids);
    const { data, error: dbErr } = await query;
    if (dbErr) return { error: dbErr.message };
    return { overdueTickets: data || [] };
  }

  async getPendingApprovals(_rawArgs, user) {
    if (![ROLES.ADMIN, ROLES.PROJECT_MANAGER, ROLES.TEAM_HEAD].includes(user.role)) {
      return { error: 'Only Admin, Project Manager, or Team Head can inspect pending approvals' };
    }
    const supabase = getSupabaseAdmin();
    const [{ data: reviews }, { data: requirements }] = await Promise.all([
      supabase
        .from('reviews')
        .select('id, ticket_id, review_level, decision, created_at')
        .eq('company_id', user.company_id)
        .eq('decision', 'PENDING')
        .limit(20),
      supabase
        .from('requirements')
        .select('id, title, status, priority')
        .eq('company_id', user.company_id)
        .in('status', ['SUBMITTED', 'UNDER_REVIEW'])
        .limit(20),
    ]);

    return {
      pendingReviews: reviews || [],
      pendingRequirements: user.role === ROLES.TEAM_HEAD ? [] : requirements || [],
    };
  }

  async getProjectRequirements(rawArgs, user) {
    const { ids, error } = await this.resolveAuthorizedProjectIds(user, rawArgs?.projectId);
    if (error) return { error };
    if (ids !== null && ids.length === 0) return { requirements: [] };

    const supabase = getSupabaseAdmin();
    let query = supabase
      .from('requirements')
      .select('id, title, status, priority, deadline, preferred_technology, project_id')
      .eq('company_id', user.company_id)
      .limit(20);

    if (user.role === ROLES.CLIENT) {
      query = query.eq('client_id', user.client_id);
    } else if (ids !== null) {
      query = query.in('project_id', ids);
    }

    const { data, error: dbErr } = await query;
    if (dbErr) return { error: dbErr.message };
    return { requirements: data || [] };
  }

  async getProjectProgress(rawArgs, user) {
    return this.getProjectSummary(rawArgs, user);
  }
}

export const AiToolExecutor = new AiToolExecutorClass();
