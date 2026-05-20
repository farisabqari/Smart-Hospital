import axios from 'axios';

const publicApi = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5036/api',
  headers: { 'Content-Type': 'application/json' },
});

export const publicService = {
  getDoctors: (params) => publicApi.get('/public/doctors', { params }),
  getDoctor: (id) => publicApi.get(`/public/doctors/${id}`),
  getDepartments: () => publicApi.get('/public/departments'),
  bookAppointment: (data) => publicApi.post('/public/appointments', data),
  sendContact: (data) => publicApi.post('/public/contact', data),
};
