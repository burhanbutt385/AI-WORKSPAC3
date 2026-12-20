import { NotificationModel } from '../models/NotificationModel.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { parsePagination } from '../utils/pagination.js';
import { AppError } from '../utils/AppError.js';

export const NotificationController = {
  async list(req, res) {
    const { page, limit, from, to } = parsePagination(req.query);
    const unreadOnly = req.query.unreadOnly === 'true';
    const result = await NotificationModel.listForUser(req.user.id, req.user.company_id, {
      unreadOnly,
      page,
      limit,
      from,
      to,
    });

    return sendSuccess(res, {
      message: 'Notifications retrieved',
      data: result.items,
      meta: result.meta,
    });
  },

  async unreadCount(req, res) {
    const count = await NotificationModel.getUnreadCount(req.user.id, req.user.company_id);
    return sendSuccess(res, { message: 'Unread count retrieved', data: { unreadCount: count } });
  },

  async markRead(req, res) {
    const updated = await NotificationModel.markAsRead(req.params.id, req.user.id, req.user.company_id);
    if (!updated) {
      throw new AppError('Notification not found', 404, 'NOT_FOUND');
    }
    return sendSuccess(res, { message: 'Notification marked as read', data: updated });
  },

  async markAllRead(req, res) {
    await NotificationModel.markAllAsRead(req.user.id, req.user.company_id);
    return sendSuccess(res, { message: 'All notifications marked as read' });
  },
};
