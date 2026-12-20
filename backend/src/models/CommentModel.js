import { BaseModel } from './BaseModel.js';
import { ROLES } from '../constants/roles.js';

class CommentModelClass extends BaseModel {
  constructor() {
    super('ticket_comments');
  }

  async listByTicket(companyId, ticketId, userRole) {
    let query = this.db
      .from(this.tableName)
      .select('*, author:profiles!ticket_comments_author_id_fkey(id, full_name, role, avatar_url)')
      .eq('company_id', companyId)
      .eq('ticket_id', ticketId)
      .order('created_at', { ascending: true });

    // Clients must never see internal team discussions
    if (userRole === ROLES.CLIENT) {
      query = query.eq('is_internal', false);
    }

    const { data, error } = await query;
    if (error) this.handleDbError(error, 'Failed to fetch comments');
    return data || [];
  }
}

export const CommentModel = new CommentModelClass();
