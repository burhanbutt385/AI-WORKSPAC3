import { getSupabaseAdmin } from '../config/supabase.js';
import { TICKET_STATUSES } from '../constants/statuses.js';

/**
 * Computes and persists deterministic project progress derived strictly from ticket records.
 */
class ProgressServiceClass {
  async recalculateProjectProgress(companyId, projectId) {
    const supabase = getSupabaseAdmin();

    const { data: tickets, error } = await supabase
      .from('tickets')
      .select('id, status, deadline, estimated_hours, actual_hours')
      .eq('company_id', companyId)
      .eq('project_id', projectId);

    if (error) {
      throw new Error(`Failed to recalculate project progress: ${error.message}`);
    }

    const list = tickets || [];
    const total = list.length;
    const completed = list.filter((t) => t.status === TICKET_STATUSES.DONE).length;
    const progressPercentage = total === 0 ? 0 : Number(((completed / total) * 100).toFixed(2));

    const { error: updateErr } = await supabase
      .from('projects')
      .update({ progress_percentage: progressPercentage })
      .eq('company_id', companyId)
      .eq('id', projectId);

    if (updateErr) {
      throw new Error(`Failed to persist project progress: ${updateErr.message}`);
    }

    const today = new Date().toISOString().slice(0, 10);
    const overdue = list.filter((t) => t.deadline && t.deadline < today && t.status !== TICKET_STATUSES.DONE).length;
    const blocked = list.filter((t) => t.status === TICKET_STATUSES.BLOCKED).length;
    const inReview = list.filter((t) => t.status === TICKET_STATUSES.IN_REVIEW).length;

    return {
      projectId,
      totalTickets: total,
      completedTickets: completed,
      pendingTickets: total - completed,
      overdueTickets: overdue,
      blockedTickets: blocked,
      inReviewTickets: inReview,
      progressPercentage,
    };
  }
}

export const ProgressService = new ProgressServiceClass();
