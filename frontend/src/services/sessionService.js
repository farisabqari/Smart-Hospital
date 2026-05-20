import api from './api';

export const sessionService = {
  getMySessions: () => api.get('/sessions/my'),
  revokeSession: (id) => api.delete(`/sessions/${id}`),
  revokeAllSessions: () => api.delete('/sessions/revoke-all'),
};
