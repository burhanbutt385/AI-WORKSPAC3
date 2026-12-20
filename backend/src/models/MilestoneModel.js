import { BaseModel } from './BaseModel.js';

class MilestoneModelClass extends BaseModel {
  constructor() {
    super('milestones');
  }

  async listByProject(companyId, projectId, { page, limit, from, to }) {
    return this.findPaginated({
      companyId,
      select: '*, approver:profiles!milestones_approved_by_fkey(id, full_name)',
      filters: { project_id: projectId },
      orderBy: 'due_date',
      ascending: true,
      page,
      limit,
      from,
      to,
    });
  }
}

export const MilestoneModel = new MilestoneModelClass();
