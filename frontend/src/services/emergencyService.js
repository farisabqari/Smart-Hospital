import api from './api';

export const emergencyService = {
  getAll: (params) => api.get('/emergency', { params }),
  getById: (id) => api.get(`/emergency/${id}`),
  create: (data) => api.post('/emergency', data),
  update: (id, data) => api.put(`/emergency/${id}`, data),
  delete: (id) => api.delete(`/emergency/${id}`),
  getStats: () => api.get('/emergency/stats'),
};
