import api from './api';

export const analyticsService = {
  getRevenueAnalytics: () => api.get('/analytics/revenue'),
  getAppointmentHeatmap: () => api.get('/analytics/appointment-heatmap'),
  getPeakHours: () => api.get('/analytics/peak-hours'),
  getDoctorPerformance: () => api.get('/analytics/doctor-performance'),
  getDepartmentActivity: () => api.get('/analytics/department-activity'),
};
