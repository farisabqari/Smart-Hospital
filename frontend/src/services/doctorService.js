import api from './api';

export const doctorService = {
  getAll: (params) => api.get('/doctors', { params }),
  getById: (id) => api.get(`/doctors/${id}`),
  create: (data) => api.post('/doctors', data),
  update: (id, data) => api.put(`/doctors/${id}`, data),
  delete: (id) => api.delete(`/doctors/${id}`),
  getAvailable: () => api.get('/doctors/available'),
  getByDepartment: (id) => api.get(`/doctors/by-department/${id}`),
};
