import { BaseModel } from './BaseModel.js';

class ProgressModelClass extends BaseModel {
  constructor() {
    super('progress_updates');
  }

  async listUpdates(companyId, { ticketId, developerId, page, limit, from, to }) {
    return this.findPaginated({
      companyId,
      select: '*, ticket:tickets(id, title, project_id, status), developer:profiles!progress_updates_developer_id_fkey(id, full_name, email)',
      filters: {
        ticket_id: ticketId,
        developer_id: developerId,
      },
      orderBy: 'update_date',
      ascending: false,
      page,
      limit,
      from,
      to,
    });
  }
}

export const ProgressModel = new ProgressModelClass();
