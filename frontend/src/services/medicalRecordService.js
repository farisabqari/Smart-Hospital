import api from './api';

export const medicalRecordService = {
  getAll: (params) => api.get('/medicalrecords', { params }),
  getByPatient: (patientId) => api.get(`/medicalrecords/by-patient/${patientId}`),
  create: (data) => api.post('/medicalrecords', data),
  update: (id, data) => api.put(`/medicalrecords/${id}`, data),
};
