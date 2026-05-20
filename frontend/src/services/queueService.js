import api from './api';

export const queueService = {
  getCurrent: () => api.get('/queue'),
  addToQueue: (data) => api.post('/queue', data),
  updateStatus: (id, status) => api.put(`/queue/${id}/status`, JSON.stringify(status), {
    headers: { 'Content-Type': 'application/json' },
  }),
};
