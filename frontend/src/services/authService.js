import { apiClient, tokenStorage } from './apiClient.js';

export const authService = {
  async login(credentials) {
    const res = await apiClient.post('/auth/login', credentials);
    const { accessToken, refreshToken, user } = res.data.data;
    tokenStorage.setTokens(accessToken, refreshToken);
    return user;
  },

  async me() {
    const res = await apiClient.get('/auth/me');
    return res.data.data;
  },

  async logout() {
    try {
      await apiClient.post('/auth/logout');
    } finally {
      tokenStorage.clear();
    }
  },
};
