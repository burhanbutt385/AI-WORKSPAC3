import { BaseModel } from './BaseModel.js';
import { AppError } from '../utils/AppError.js';

class UserModelClass extends BaseModel {
  constructor() {
    super('profiles');
  }

  async listUsers(companyId, { role, status, search, page, limit, from, to }) {
    return this.findPaginated({
      companyId,
      filters: { role, status },
      search,
      searchColumns: ['full_name', 'email', 'experience_summary'],
      page,
      limit,
      from,
      to,
    });
  }

  async createAuthUserAndProfile({ companyId, email, password, fullName, role, skills = [], experienceSummary = '' }) {
    const { data: createdAuth, error: authError } = await this.db.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName, role },
    });

    if (authError || !createdAuth?.user) {
      const status = authError?.message?.toLowerCase().includes('already') ? 409 : 400;
      throw new AppError(authError?.message || 'Failed to create auth user', status, 'USER_CREATE_FAILED');
    }

    try {
      const profile = await this.create({
        id: createdAuth.user.id,
        company_id: companyId,
        full_name: fullName,
        email,
        role,
        skills,
        experience_summary: experienceSummary,
        status: 'ACTIVE',
      });
      return profile;
    } catch (err) {
      // Roll back auth user if profile insertion fails
      await this.db.auth.admin.deleteUser(createdAuth.user.id).catch(() => {});
      throw err;
    }
  }

  async getDevelopersWithWorkload(companyId) {
    const { data: developers, error: devErr } = await this.db
      .from('profiles')
      .select('id, full_name, email, avatar_url, skills, experience_summary, status')
      .eq('company_id', companyId)
      .eq('role', 'DEVELOPER')
      .order('full_name', { ascending: true });

    if (devErr) this.handleDbError(devErr, 'Failed to fetch developers');

    const { data: memberships, error: memErr } = await this.db
      .from('team_members')
      .select('developer_id, team:teams(id, name, specialization)')
      .eq('company_id', companyId);

    if (memErr) this.handleDbError(memErr, 'Failed to fetch team memberships');

    const { data: activeTickets, error: tktErr } = await this.db
      .from('tickets')
      .select('id, assigned_to, status, estimated_hours')
      .eq('company_id', companyId)
      .neq('status', 'DONE');

    if (tktErr) this.handleDbError(tktErr, 'Failed to fetch developer workload');

    const teamsByDev = new Map();
    for (const m of memberships || []) {
      const list = teamsByDev.get(m.developer_id) || [];
      if (m.team) list.push(m.team);
      teamsByDev.set(m.developer_id, list);
    }

    const workloadByDev = new Map();
    for (const t of activeTickets || []) {
      if (!t.assigned_to) continue;
      const current = workloadByDev.get(t.assigned_to) || { activeTickets: 0, estimatedHours: 0 };
      current.activeTickets += 1;
      current.estimatedHours += Number(t.estimated_hours || 0);
      workloadByDev.set(t.assigned_to, current);
    }

    return (developers || []).map((dev) => ({
      ...dev,
      teams: teamsByDev.get(dev.id) || [],
      workload: workloadByDev.get(dev.id) || { activeTickets: 0, estimatedHours: 0 },
    }));
  }
}

export const UserModel = new UserModelClass();
