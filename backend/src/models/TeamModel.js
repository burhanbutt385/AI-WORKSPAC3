import { BaseModel } from './BaseModel.js';

class TeamModelClass extends BaseModel {
  constructor() {
    super('teams');
  }

  async listTeams(companyId, { status, search, page, limit, from, to }) {
    const result = await this.findPaginated({
      companyId,
      select: '*, team_head:profiles!teams_team_head_id_fkey(id, full_name, email, avatar_url)',
      filters: { status },
      search,
      searchColumns: ['name', 'specialization', 'description'],
      page,
      limit,
      from,
      to,
    });

    const teamIds = result.items.map((t) => t.id);
    if (teamIds.length === 0) return result;

    const { data: members, error: memErr } = await this.db
      .from('team_members')
      .select('team_id, developer:profiles!team_members_developer_id_fkey(id, full_name, email, skills, status)')
      .eq('company_id', companyId)
      .in('team_id', teamIds);

    if (memErr) this.handleDbError(memErr, 'Failed to load team members');

    const { data: tickets, error: tktErr } = await this.db
      .from('tickets')
      .select('team_id, status, estimated_hours')
      .eq('company_id', companyId)
      .in('team_id', teamIds);

    if (tktErr) this.handleDbError(tktErr, 'Failed to load team workload');

    const membersMap = new Map();
    for (const row of members || []) {
      const list = membersMap.get(row.team_id) || [];
      if (row.developer) list.push(row.developer);
      membersMap.set(row.team_id, list);
    }

    const workloadMap = new Map();
    for (const t of tickets || []) {
      const stats = workloadMap.get(t.team_id) || { totalTickets: 0, openTickets: 0, completedTickets: 0, estimatedHours: 0 };
      stats.totalTickets += 1;
      if (t.status === 'DONE') stats.completedTickets += 1;
      else stats.openTickets += 1;
      stats.estimatedHours += Number(t.estimated_hours || 0);
      workloadMap.set(t.team_id, stats);
    }

    result.items = result.items.map((team) => ({
      ...team,
      members: membersMap.get(team.id) || [],
      workload: workloadMap.get(team.id) || { totalTickets: 0, openTickets: 0, completedTickets: 0, estimatedHours: 0 },
    }));

    return result;
  }

  async getTeamDetails(teamId, companyId) {
    const team = await this.findByIdOrThrow(teamId, {
      companyId,
      select: '*, team_head:profiles!teams_team_head_id_fkey(id, full_name, email, skills)',
    });

    const { data: members, error: memErr } = await this.db
      .from('team_members')
      .select('id, joined_at, developer:profiles!team_members_developer_id_fkey(id, full_name, email, skills, experience_summary, status)')
      .eq('company_id', companyId)
      .eq('team_id', teamId);

    if (memErr) this.handleDbError(memErr, 'Failed to fetch team members');

    const { data: projectLinks, error: projErr } = await this.db
      .from('project_teams')
      .select('project:projects(id, name, status, priority, deadline, progress_percentage)')
      .eq('company_id', companyId)
      .eq('team_id', teamId);

    if (projErr) this.handleDbError(projErr, 'Failed to fetch team projects');

    return {
      ...team,
      members: (members || []).map((m) => m.developer).filter(Boolean),
      projects: (projectLinks || []).map((p) => p.project).filter(Boolean),
    };
  }

  async addMember(companyId, teamId, developerId) {
    await this.findByIdOrThrow(teamId, { companyId });
    const { data, error } = await this.db
      .from('team_members')
      .upsert(
        { company_id: companyId, team_id: teamId, developer_id: developerId },
        { onConflict: 'team_id,developer_id' }
      )
      .select('*')
      .single();

    if (error) this.handleDbError(error, 'Failed to add team member');
    return data;
  }

  async removeMember(companyId, teamId, developerId) {
    const { error } = await this.db
      .from('team_members')
      .delete()
      .eq('company_id', companyId)
      .eq('team_id', teamId)
      .eq('developer_id', developerId);

    if (error) this.handleDbError(error, 'Failed to remove team member');
    return { removed: true };
  }

  async getTeamIdsForUser(userId, companyId) {
    const { data: headedTeams } = await this.db
      .from('teams')
      .select('id')
      .eq('company_id', companyId)
      .eq('team_head_id', userId);

    const { data: memberTeams } = await this.db
      .from('team_members')
      .select('team_id')
      .eq('company_id', companyId)
      .eq('developer_id', userId);

    const ids = new Set([
      ...(headedTeams || []).map((t) => t.id),
      ...(memberTeams || []).map((m) => m.team_id),
    ]);
    return Array.from(ids);
  }
}

export const TeamModel = new TeamModelClass();
