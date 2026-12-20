import { apiClient } from './apiClient.js';

export const teamService = {
  listTeams: (params) => apiClient.get('/teams', { params }).then((r) => r.data),
  getTeam: (id) => apiClient.get(`/teams/${id}`).then((r) => r.data.data),
  createTeam: (payload) => apiClient.post('/teams', payload).then((r) => r.data.data),
  updateTeam: (id, payload) => apiClient.patch(`/teams/${id}`, payload).then((r) => r.data.data),
  addMember: (teamId, developerId) => apiClient.post(`/teams/${teamId}/members`, { developerId }).then((r) => r.data.data),
  removeMember: (teamId, developerId) => apiClient.delete(`/teams/${teamId}/members/${developerId}`).then((r) => r.data),

  listUsers: (params) => apiClient.get('/users', { params }).then((r) => r.data),
  getDevelopersWorkload: () => apiClient.get('/users/developers/workload').then((r) => r.data.data),
  createUser: (payload) => apiClient.post('/users', payload).then((r) => r.data.data),
  updateUser: (id, payload) => apiClient.patch(`/users/${id}`, payload).then((r) => r.data.data),
  deactivateUser: (id) => apiClient.delete(`/users/${id}`).then((r) => r.data.data),

  listClients: (params) => apiClient.get('/clients', { params }).then((r) => r.data),
  createClient: (payload) => apiClient.post('/clients', payload).then((r) => r.data.data),
  updateClient: (id, payload) => apiClient.patch(`/clients/${id}`, payload).then((r) => r.data.data),

  getCompany: () => apiClient.get('/companies/me').then((r) => r.data.data),
  updateCompany: (payload) => apiClient.patch('/companies/me', payload).then((r) => r.data.data),
};
