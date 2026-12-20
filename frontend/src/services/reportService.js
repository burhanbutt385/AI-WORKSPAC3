import { apiClient } from './apiClient.js';

export const reportService = {
  getDashboard: () => apiClient.get('/reports/dashboard').then((r) => r.data.data),
  exportCsv: (type) =>
    apiClient.get('/reports/export', { params: { type }, responseType: 'blob' }).then((r) => r.data),
  getActivityLogs: (params) => apiClient.get('/reports/activity-logs', { params }).then((r) => r.data),
};
