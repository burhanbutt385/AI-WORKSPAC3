import { apiClient } from './apiClient.js';

export const projectService = {
  list: (params) => apiClient.get('/projects', { params }).then((r) => r.data),
  getById: (id) => apiClient.get(`/projects/${id}`).then((r) => r.data.data),
  getTimeline: (id) => apiClient.get(`/projects/${id}/timeline`).then((r) => r.data.data),
  create: (payload) => apiClient.post('/projects', payload).then((r) => r.data.data),
  update: (id, payload) => apiClient.patch(`/projects/${id}`, payload).then((r) => r.data.data),
  assignTeams: (id, teamIds) => apiClient.put(`/projects/${id}/teams`, { teamIds }).then((r) => r.data.data),
  listMilestones: (params) => apiClient.get('/milestones', { params }).then((r) => r.data),
  createMilestone: (payload) => apiClient.post('/milestones', payload).then((r) => r.data.data),
  approveMilestone: (id) => apiClient.post(`/milestones/${id}/approve`).then((r) => r.data.data),
};
