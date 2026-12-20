import { BaseModel } from './BaseModel.js';
import { ROLES } from '../constants/roles.js';

class RequirementModelClass extends BaseModel {
  constructor() {
    super('requirements');
  }

  async listRequirements(user, { status, priority, projectId, clientId, search, page, limit, from, to }) {
    const filters = {
      status,
      priority,
      project_id: projectId,
      client_id: user.role === ROLES.CLIENT ? user.client_id : clientId,
    };

    return this.findPaginated({
      companyId: user.company_id,
      select: '*, client:clients(id, client_name, company_name), project:projects(id, name, status), reviewer:profiles!requirements_reviewed_by_fkey(id, full_name)',
      filters,
      search,
      searchColumns: ['title', 'description', 'preferred_technology'],
      page,
      limit,
      from,
      to,
    });
  }

  async getWithAttachments(id, companyId) {
    const requirement = await this.findByIdOrThrow(id, {
      companyId,
      select: '*, client:clients(id, client_name, company_name, email), project:projects(id, name, status), reviewer:profiles!requirements_reviewed_by_fkey(id, full_name)',
    });

    const { data: attachments, error } = await this.db
      .from('requirement_attachments')
      .select('*')
      .eq('company_id', companyId)
      .eq('requirement_id', id)
      .order('created_at', { ascending: false });

    if (error) this.handleDbError(error, 'Failed to fetch requirement attachments');
    return { ...requirement, attachments: attachments || [] };
  }

  async addAttachment(payload) {
    const { data, error } = await this.db
      .from('requirement_attachments')
      .insert(payload)
      .select('*')
      .single();
    if (error) this.handleDbError(error, 'Failed to save requirement attachment');
    return data;
  }
}

export const RequirementModel = new RequirementModelClass();
