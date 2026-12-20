import { BaseModel } from './BaseModel.js';
import { ProjectModel } from './ProjectModel.js';
import { buildPaginationMeta } from '../utils/pagination.js';

class TicketModelClass extends BaseModel {
  constructor() {
    super('tickets');
  }

  async listTickets(user, { projectId, teamId, assignedTo, status, priority, ticketType, overdueOnly, search, page, limit, from, to }) {
    const accessibleIds = await ProjectModel.getAccessibleProjectIds(user);
    if (accessibleIds !== null && accessibleIds.length === 0) {
      return { items: [], meta: buildPaginationMeta(page, limit, 0) };
    }

    let query = this.db
      .from(this.tableName)
      .select(
        '*, project:projects(id, name, status), team:teams(id, name, specialization), assignee:profiles!tickets_assigned_to_fkey(id, full_name, email, avatar_url), creator:profiles!tickets_created_by_fkey(id, full_name)',
        { count: 'exact' }
      )
      .eq('company_id', user.company_id);

    if (accessibleIds !== null) {
      query = query.in('project_id', accessibleIds);
    }
    if (projectId) query = query.eq('project_id', projectId);
    if (teamId) query = query.eq('team_id', teamId);
    if (assignedTo) query = query.eq('assigned_to', assignedTo);
    if (status) query = query.eq('status', status);
    if (priority) query = query.eq('priority', priority);
    if (ticketType) query = query.eq('ticket_type', ticketType);
    if (overdueOnly) {
      const today = new Date().toISOString().slice(0, 10);
      query = query.lt('deadline', today).neq('status', 'DONE');
    }
    if (search) {
      const escaped = search.replace(/[%_,()]/g, ' ').trim();
      if (escaped) query = query.or(`title.ilike.%${escaped}%,description.ilike.%${escaped}%`);
    }

    const { data, count, error } = await query.order('created_at', { ascending: false }).range(from, to);
    if (error) this.handleDbError(error, 'Failed to list tickets');

    return {
      items: data || [],
      meta: buildPaginationMeta(page, limit, count || 0),
    };
  }

  async getTicketDetails(ticketId, companyId) {
    const ticket = await this.findByIdOrThrow(ticketId, {
      companyId,
      select:
        '*, project:projects(id, name, client_id, manager_id), team:teams(id, name, team_head_id), milestone:milestones(id, title), assignee:profiles!tickets_assigned_to_fkey(id, full_name, email, skills), creator:profiles!tickets_created_by_fkey(id, full_name)',
    });

    const [{ data: attachments }, { data: activity }] = await Promise.all([
      this.db
        .from('ticket_attachments')
        .select('*')
        .eq('company_id', companyId)
        .eq('ticket_id', ticketId)
        .order('created_at', { ascending: false }),
      this.db
        .from('ticket_activity_logs')
        .select('*, actor:profiles!ticket_activity_logs_actor_id_fkey(id, full_name, role)')
        .eq('company_id', companyId)
        .eq('ticket_id', ticketId)
        .order('created_at', { ascending: false }),
    ]);

    return {
      ...ticket,
      attachments: attachments || [],
      activity_logs: activity || [],
    };
  }

  async logActivity({ companyId, ticketId, actorId, action, metadata = {} }) {
    const { error } = await this.db.from('ticket_activity_logs').insert({
      company_id: companyId,
      ticket_id: ticketId,
      actor_id: actorId,
      action,
      metadata,
    });
    if (error) {
      console.error('[TicketActivity] Failed:', error.message);
    }
  }

  async addAttachment(payload) {
    const { data, error } = await this.db
      .from('ticket_attachments')
      .insert(payload)
      .select('*')
      .single();
    if (error) this.handleDbError(error, 'Failed to save ticket attachment');
    return data;
  }

  async createMany(ticketsPayload) {
    const { data, error } = await this.db
      .from(this.tableName)
      .insert(ticketsPayload)
      .select('*');
    if (error) this.handleDbError(error, 'Failed to create generated tickets');
    return data || [];
  }
}

export const TicketModel = new TicketModelClass();
