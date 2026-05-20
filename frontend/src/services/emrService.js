import api from './api';

export const emrService = {
  getAll: (params) => api.get('/emr', { params }),
  getByPatient: (patientId) => api.get(`/emr/by-patient/${patientId}`),
  getById: (id) => api.get(`/emr/${id}`),
  create: (data) => api.post('/emr', data),
  update: (id, data) => api.put(`/emr/${id}`, data),
  delete: (id) => api.delete(`/emr/${id}`),
};
