import { apiClient } from './apiClient.js';

export const ticketService = {
  list: (params) => apiClient.get('/tickets', { params }).then((r) => r.data),
  getById: (id) => apiClient.get(`/tickets/${id}`).then((r) => r.data.data),
  create: (payload) => apiClient.post('/tickets', payload).then((r) => r.data.data),
  update: (id, payload) => apiClient.patch(`/tickets/${id}`, payload).then((r) => r.data.data),
  uploadAttachment: (id, file, attachmentKind = 'GENERAL') => {
    const form = new FormData();
    form.append('file', file);
    form.append('attachmentKind', attachmentKind);
    return apiClient.post(`/tickets/${id}/attachments`, form).then((r) => r.data.data);
  },
  listComments: (ticketId) => apiClient.get(`/comments/ticket/${ticketId}`).then((r) => r.data.data),
  addComment: (payload) => apiClient.post('/comments', payload).then((r) => r.data.data),
  listProgress: (params) => apiClient.get('/progress', { params }).then((r) => r.data),
  logProgress: (payload) => apiClient.post('/progress', payload).then((r) => r.data.data),
  listReviews: (params) => apiClient.get('/reviews', { params }).then((r) => r.data),
  submitForReview: (payload) => apiClient.post('/reviews/submit', payload).then((r) => r.data.data),
  decideReview: (id, payload) => apiClient.patch(`/reviews/${id}/decide`, payload).then((r) => r.data.data),
};
