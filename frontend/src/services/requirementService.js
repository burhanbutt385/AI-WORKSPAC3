import { apiClient } from './apiClient.js';

export const requirementService = {
  list: (params) => apiClient.get('/requirements', { params }).then((r) => r.data),
  getById: (id) => apiClient.get(`/requirements/${id}`).then((r) => r.data.data),
  create: (payload) => apiClient.post('/requirements', payload).then((r) => r.data.data),
  review: (id, payload) => apiClient.patch(`/requirements/${id}/review`, payload).then((r) => r.data.data),
  uploadAttachment: (id, file) => {
    const form = new FormData();
    form.append('file', file);
    return apiClient.post(`/requirements/${id}/attachments`, form).then((r) => r.data.data);
  },
  approveTaskPlan: (id, payload) => apiClient.post(`/requirements/${id}/approve-plan`, payload).then((r) => r.data.data),
  listChangeRequests: (params) => apiClient.get('/change-requests', { params }).then((r) => r.data),
  createChangeRequest: (payload) => apiClient.post('/change-requests', payload).then((r) => r.data.data),
  updateChangeRequestStatus: (id, payload) =>
    apiClient.patch(`/change-requests/${id}/status`, payload).then((r) => r.data.data),
};
