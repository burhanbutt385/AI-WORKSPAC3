import { BaseModel } from './BaseModel.js';

class ActivityLogModelClass extends BaseModel {
  constructor() {
    super('activity_logs');
  }

  async record({ companyId, actorId = null, action, entityType, entityId = null, details = {} }) {
    const { error } = await this.db.from(this.tableName).insert({
      company_id: companyId,
      actor_id: actorId,
      action,
      entity_type: entityType,
      entity_id: entityId,
      details,
    });
    if (error) {
      console.error('[ActivityLog] Insert failed:', error.message);
    }
  }

  async listByCompany(companyId, { page, limit, from, to, entityType, actorId }) {
    return this.findPaginated({
      companyId,
      select: '*, actor:profiles!activity_logs_actor_id_fkey(id, full_name, email, role)',
      filters: {
        entity_type: entityType,
        actor_id: actorId,
      },
      page,
      limit,
      from,
      to,
    });
  }
}

export const ActivityLogModel = new ActivityLogModelClass();
