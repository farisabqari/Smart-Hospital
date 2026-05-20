import api from './api';

export const activityLogService = {
  getAll: (params) => api.get('/activitylogs', { params }),
};
