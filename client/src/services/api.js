import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3001/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

export const jobsApi = {
  getAll: (params) => api.get('/jobs', { params }).then(res => res.data),
  getStats: () => api.get('/jobs/stats').then(res => res.data),
  getById: (id) => api.get(`/jobs/${id}`).then(res => res.data),
  create: (data) => api.post('/jobs', data, {
    headers: { 'Content-Type': data instanceof FormData ? 'multipart/form-data' : 'application/json' }
  }).then(res => res.data),
  update: (id, data) => api.put(`/jobs/${id}`, data, {
    headers: { 'Content-Type': data instanceof FormData ? 'multipart/form-data' : 'application/json' }
  }).then(res => res.data),
  delete: (id) => api.delete(`/jobs/${id}`).then(res => res.data)
};

export const settingsApi = {
  get: () => api.get('/settings').then(res => res.data),
  update: (data) => api.put('/settings', data, {
    headers: { 'Content-Type': data instanceof FormData ? 'multipart/form-data' : 'application/json' }
  }).then(res => res.data)
};

export const operationsApi = {
  getAll: () => api.get('/operations').then(res => res.data),
  getById: (id) => api.get(`/operations/${id}`).then(res => res.data),
  create: (data) => api.post('/operations', data).then(res => res.data),
  update: (id, data) => api.put(`/operations/${id}`, data).then(res => res.data),
  delete: (id) => api.delete(`/operations/${id}`).then(res => res.data)
};

export default api;
