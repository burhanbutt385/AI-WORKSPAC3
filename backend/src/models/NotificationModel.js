import { BaseModel } from './BaseModel.js';

class NotificationModelClass extends BaseModel {
  constructor() {
    super('notifications');
  }

  async listForUser(userId, companyId, { unreadOnly = false, page, limit, from, to }) {
    const filters = unreadOnly ? { user_id: userId, is_read: false } : { user_id: userId };
    return this.findPaginated({
      companyId,
      filters,
      page,
      limit,
      from,
      to,
    });
  }

  async getUnreadCount(userId, companyId) {
    const { count, error } = await this.db
      .from(this.tableName)
      .select('id', { count: 'exact', head: true })
      .eq('company_id', companyId)
      .eq('user_id', userId)
      .eq('is_read', false);

    if (error) this.handleDbError(error, 'Failed to count unread notifications');
    return count || 0;
  }

  async markAsRead(notificationId, userId, companyId) {
    const { data, error } = await this.db
      .from(this.tableName)
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq('id', notificationId)
      .eq('user_id', userId)
      .eq('company_id', companyId)
      .select('*')
      .maybeSingle();

    if (error) this.handleDbError(error, 'Failed to mark notification read');
    return data;
  }

  async markAllAsRead(userId, companyId) {
    const { error } = await this.db
      .from(this.tableName)
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq('user_id', userId)
      .eq('company_id', companyId)
      .eq('is_read', false);

    if (error) this.handleDbError(error, 'Failed to mark all notifications read');
    return { updated: true };
  }
}

export const NotificationModel = new NotificationModelClass();
