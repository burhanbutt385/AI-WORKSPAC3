import { BaseModel } from './BaseModel.js';

class ReviewModelClass extends BaseModel {
  constructor() {
    super('reviews');
  }

  async listReviews(companyId, { ticketId, decision, reviewLevel, teamId, page, limit, from, to }) {
    let query = this.db
      .from(this.tableName)
      .select(
        '*, ticket:tickets(id, title, status, priority, project_id, team_id, assigned_to), submitter:profiles!reviews_submitted_by_fkey(id, full_name, email), reviewer:profiles!reviews_reviewer_id_fkey(id, full_name, role)',
        { count: 'exact' }
      )
      .eq('company_id', companyId);

    if (ticketId) query = query.eq('ticket_id', ticketId);
    if (decision) query = query.eq('decision', decision);
    if (reviewLevel) query = query.eq('review_level', reviewLevel);

    const { data, count, error } = await query.order('created_at', { ascending: false }).range(from, to);
    if (error) this.handleDbError(error, 'Failed to list reviews');

    let items = data || [];
    if (teamId) {
      items = items.filter((r) => r.ticket?.team_id === teamId);
    }

    return {
      items,
      meta: {
        page,
        limit,
        total: teamId ? items.length : count || 0,
        totalPages: Math.max(1, Math.ceil((teamId ? items.length : count || 0) / limit)),
      },
    };
  }
}

export const ReviewModel = new ReviewModelClass();
