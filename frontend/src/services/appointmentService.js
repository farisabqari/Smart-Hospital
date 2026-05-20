import api from './api';

export const appointmentService = {
  getAll: (params) => api.get('/appointments', { params }),
  getById: (id) => api.get(`/appointments/${id}`),
  create: (data) => api.post('/appointments', data),
  update: (id, data) => api.put(`/appointments/${id}`, data),
  delete: (id) => api.delete(`/appointments/${id}`),
  getByPatient: (id) => api.get(`/appointments/by-patient/${id}`),
  getByDoctor: (id) => api.get(`/appointments/by-doctor/${id}`),
  getByDate: (date) => api.get('/appointments/by-date', { params: { date } }),
};
