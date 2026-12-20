import { BaseModel } from './BaseModel.js';
import { ROLES } from '../constants/roles.js';
import { TeamModel } from './TeamModel.js';
import { AppError } from '../utils/AppError.js';
import { buildPaginationMeta } from '../utils/pagination.js';

class ProjectModelClass extends BaseModel {
  constructor() {
    super('projects');
  }

  async getAccessibleProjectIds(user) {
    if ([ROLES.ADMIN, ROLES.PROJECT_MANAGER].includes(user.role)) {
      return null; // Full company access
    }

    if (user.role === ROLES.CLIENT) {
      if (!user.client_id) return [];
      const { data, error } = await this.db
        .from('projects')
        .select('id')
        .eq('company_id', user.company_id)
        .eq('client_id', user.client_id);
      if (error) this.handleDbError(error, 'Failed to resolve client projects');
      return (data || []).map((p) => p.id);
    }

    const teamIds = await TeamModel.getTeamIdsForUser(user.id, user.company_id);
    const projectIds = new Set();

    if (teamIds.length > 0) {
      const { data: teamProjects, error } = await this.db
        .from('project_teams')
        .select('project_id')
        .eq('company_id', user.company_id)
        .in('team_id', teamIds);
      if (error) this.handleDbError(error, 'Failed to resolve team projects');
      for (const row of teamProjects || []) projectIds.add(row.project_id);
    }

    const { data: assignedTicketProjects } = await this.db
      .from('tickets')
      .select('project_id')
      .eq('company_id', user.company_id)
      .eq('assigned_to', user.id);

    for (const row of assignedTicketProjects || []) projectIds.add(row.project_id);

    return Array.from(projectIds);
  }

  async assertUserCanAccessProject(user, projectId) {
    const project = await this.findByIdOrThrow(projectId, { companyId: user.company_id });
    const accessibleIds = await this.getAccessibleProjectIds(user);
    if (accessibleIds !== null && !accessibleIds.includes(project.id)) {
      throw new AppError('You are not authorized to access this project', 403, 'PROJECT_ACCESS_DENIED');
    }
    return project;
  }

  async listProjects(user, { status, priority, clientId, search, page, limit, from, to }) {
    const accessibleIds = await this.getAccessibleProjectIds(user);
    if (accessibleIds !== null && accessibleIds.length === 0) {
      return { items: [], meta: buildPaginationMeta(page, limit, 0) };
    }

    let query = this.db
      .from(this.tableName)
      .select(
        '*, client:clients(id, client_name, company_name), manager:profiles!projects_manager_id_fkey(id, full_name, email)',
        { count: 'exact' }
      )
      .eq('company_id', user.company_id);

    if (accessibleIds !== null) {
      query = query.in('id', accessibleIds);
    }
    if (status) query = query.eq('status', status);
    if (priority) query = query.eq('priority', priority);
    if (clientId) query = query.eq('client_id', clientId);
    if (search) {
      const escaped = search.replace(/[%_,()]/g, ' ').trim();
      if (escaped) query = query.or(`name.ilike.%${escaped}%,description.ilike.%${escaped}%`);
    }

    const { data, count, error } = await query.order('created_at', { ascending: false }).range(from, to);
    if (error) this.handleDbError(error, 'Failed to list projects');

    const projectIds = (data || []).map((p) => p.id);
    const teamsByProject = new Map();

    if (projectIds.length > 0) {
      const { data: teamLinks } = await this.db
        .from('project_teams')
        .select('project_id, team:teams(id, name, specialization)')
        .eq('company_id', user.company_id)
        .in('project_id', projectIds);

      for (const link of teamLinks || []) {
        const list = teamsByProject.get(link.project_id) || [];
        if (link.team) list.push(link.team);
        teamsByProject.set(link.project_id, list);
      }
    }

    return {
      items: (data || []).map((p) => ({
        ...p,
        teams: teamsByProject.get(p.id) || [],
      })),
      meta: buildPaginationMeta(page, limit, count || 0),
    };
  }

  async getProjectDetails(user, projectId) {
    await this.assertUserCanAccessProject(user, projectId);

    const project = await this.findByIdOrThrow(projectId, {
      companyId: user.company_id,
      select: '*, client:clients(id, client_name, company_name, email), manager:profiles!projects_manager_id_fkey(id, full_name, email)',
    });

    const [{ data: teamLinks }, { data: milestones }, { data: tickets }] = await Promise.all([
      this.db
        .from('project_teams')
        .select('team:teams(id, name, specialization, team_head_id)')
        .eq('company_id', user.company_id)
        .eq('project_id', projectId),
      this.db
        .from('milestones')
        .select('*')
        .eq('company_id', user.company_id)
        .eq('project_id', projectId)
        .order('due_date', { ascending: true }),
      this.db
        .from('tickets')
        .select('id, title, status, priority, ticket_type, deadline, team_id, assigned_to, estimated_hours, actual_hours')
        .eq('company_id', user.company_id)
        .eq('project_id', projectId),
    ]);

    return {
      ...project,
      teams: (teamLinks || []).map((l) => l.team).filter(Boolean),
      milestones: milestones || [],
      tickets: tickets || [],
    };
  }

  async syncTeams(companyId, projectId, teamIds = []) {
    await this.findByIdOrThrow(projectId, { companyId });
    const { error: delErr } = await this.db
      .from('project_teams')
      .delete()
      .eq('company_id', companyId)
      .eq('project_id', projectId);
    if (delErr) this.handleDbError(delErr, 'Failed to clear project teams');

    if (teamIds.length === 0) return [];

    const rows = teamIds.map((teamId) => ({
      company_id: companyId,
      project_id: projectId,
      team_id: teamId,
    }));

    const { data, error } = await this.db.from('project_teams').insert(rows).select('*');
    if (error) this.handleDbError(error, 'Failed to assign teams to project');
    return data || [];
  }
}

export const ProjectModel = new ProjectModelClass();
