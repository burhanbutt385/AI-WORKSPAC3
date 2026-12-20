import { BaseModel } from './BaseModel.js';
import { ROLES } from '../constants/roles.js';

class ChangeRequestModelClass extends BaseModel {
  constructor() {
    super('change_requests');
  }

  async listChangeRequests(user, { projectId, clientId, status, search, page, limit, from, to }) {
    return this.findPaginated({
      companyId: user.company_id,
      select: '*, project:projects(id, name, status), client:clients(id, client_name, company_name), reviewer:profiles!change_requests_reviewed_by_fkey(id, full_name)',
      filters: {
        project_id: projectId,
        status,
        client_id: user.role === ROLES.CLIENT ? user.client_id : clientId,
      },
      search,
      searchColumns: ['title', 'description', 'reason'],
      page,
      limit,
      from,
      to,
    });
  }
}

export const ChangeRequestModel = new ChangeRequestModelClass();
