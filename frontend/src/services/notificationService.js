import api from './api';

export const notificationService = {
  getMine: () => api.get('/notifications'),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  create: (data) => api.post('/notifications', data),
};
