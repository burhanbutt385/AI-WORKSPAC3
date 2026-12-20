import { getSupabaseAdmin } from '../config/supabase.js';

/**
 * Dispatches in-app notifications to target users without leaking cross-company data.
 */
class NotificationServiceClass {
  async notifyUsers({ companyId, userIds = [], eventType, title, message, entityType = null, entityId = null }) {
    const uniqueIds = Array.from(new Set(userIds.filter(Boolean)));
    if (!companyId || uniqueIds.length === 0) return [];

    const rows = uniqueIds.map((userId) => ({
      company_id: companyId,
      user_id: userId,
      event_type: eventType,
      title,
      message,
      entity_type: entityType,
      entity_id: entityId,
    }));

    try {
      const supabase = getSupabaseAdmin();
      const { data, error } = await supabase.from('notifications').insert(rows).select('*');
      if (error) {
        console.error('[NotificationService] Insert failed:', error.message);
        return [];
      }
      return data || [];
    } catch (err) {
      console.error('[NotificationService] Error:', err.message);
      return [];
    }
  }

  async notifyCompanyManagers({ companyId, eventType, title, message, entityType = null, entityId = null }) {
    try {
      const supabase = getSupabaseAdmin();
      const { data: managers } = await supabase
        .from('profiles')
        .select('id')
        .eq('company_id', companyId)
        .in('role', ['ADMIN', 'PROJECT_MANAGER'])
        .eq('status', 'ACTIVE');

      return this.notifyUsers({
        companyId,
        userIds: (managers || []).map((m) => m.id),
        eventType,
        title,
        message,
        entityType,
        entityId,
      });
    } catch (err) {
      console.error('[NotificationService] notifyCompanyManagers error:', err.message);
      return [];
    }
  }
}

export const NotificationService = new NotificationServiceClass();
