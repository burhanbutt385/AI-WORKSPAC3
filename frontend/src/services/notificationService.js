import { apiClient } from './apiClient.js';

export const notificationService = {
  list: (params) => apiClient.get('/notifications', { params }).then((r) => r.data),
  getUnreadCount: () => apiClient.get('/notifications/unread-count').then((r) => r.data.data.unreadCount),
  markRead: (id) => apiClient.patch(`/notifications/${id}/read`).then((r) => r.data.data),
  markAllRead: () => apiClient.patch('/notifications/read-all').then((r) => r.data),
};
