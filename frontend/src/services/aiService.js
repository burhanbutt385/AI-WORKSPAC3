import { apiClient } from './apiClient.js';

export const aiService = {
  analyzeRequirement: (requirementId) =>
    apiClient.post('/ai/analyze-requirement', { requirementId }).then((r) => r.data.data),
  recommendTeams: (projectId, tasks) =>
    apiClient.post('/ai/recommend-teams', { projectId, tasks }).then((r) => r.data.data),
  analyzeChangeImpact: (changeRequestId) =>
    apiClient.post('/ai/analyze-change-impact', { changeRequestId }).then((r) => r.data.data),
  summarizeReport: (reportType) =>
    apiClient.post('/ai/summarize-report', { reportType }).then((r) => r.data.data),
  listConversations: (params) => apiClient.get('/ai/conversations', { params }).then((r) => r.data),
  createConversation: (payload) => apiClient.post('/ai/conversations', payload).then((r) => r.data.data),
  getConversation: (id) => apiClient.get(`/ai/conversations/${id}`).then((r) => r.data.data),
  clearConversation: (id) => apiClient.delete(`/ai/conversations/${id}/messages`).then((r) => r.data),
  chat: (payload) => apiClient.post('/ai/chat', payload).then((r) => r.data.data),
};
