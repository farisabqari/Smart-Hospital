import api from './api';

export const prescriptionService = {
  getAll: (params) => api.get('/prescriptions', { params }),
  getByPatient: (patientId) => api.get(`/prescriptions/by-patient/${patientId}`),
  getById: (id) => api.get(`/prescriptions/${id}`),
  create: (data) => api.post('/prescriptions', data),
  update: (id, data) => api.put(`/prescriptions/${id}`, data),
  delete: (id) => api.delete(`/prescriptions/${id}`),
};
