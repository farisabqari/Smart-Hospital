import api from './api';

export const settingsService = {
  getAll: () => api.get('/settings'),
  update: (key, data) => api.put(`/settings/${key}`, data),
  getEmailTemplates: () => api.get('/settings/email-templates'),
  updateEmailTemplate: (id, data) => api.put(`/settings/email-templates/${id}`, data),
  getHospitalInfo: () => api.get('/settings/hospital-info'),
};
