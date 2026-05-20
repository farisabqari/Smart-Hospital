import api from './api';

export const invoiceService = {
  getAll: (params) => api.get('/invoices', { params }),
  getById: (id) => api.get(`/invoices/${id}`),
  create: (data) => api.post('/invoices', data),
  updateStatus: (id, data) => api.put(`/invoices/${id}/status`, data),
  getStats: () => api.get('/invoices/stats'),
};
