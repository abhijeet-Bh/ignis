import axios from 'axios';

const api = axios.create({
  baseURL: `http://${window.location.hostname}:3001/api`,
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

export const studyPlanApi = {
  getAll: (params) => api.get('/study-plans', { params }).then(res => res.data),
  getById: (id) => api.get(`/study-plans/${id}`).then(res => res.data),
  create: (data) => api.post('/study-plans', data).then(res => res.data),
  update: (id, data) => api.put(`/study-plans/${id}`, data).then(res => res.data),
  updateStatus: (id, data) => api.put(`/study-plans/${id}/status`, data).then(res => res.data),
  pause: (id) => api.post(`/study-plans/${id}/pause`).then(res => res.data),
  resume: (id) => api.post(`/study-plans/${id}/resume`).then(res => res.data),
  complete: (id) => api.post(`/study-plans/${id}/complete`).then(res => res.data),
  getActivity: (id) => api.get(`/study-plans/${id}/activity`).then(res => res.data),
  getStats: (id) => api.get(`/study-plans/${id}/stats`).then(res => res.data),
  delete: (id) => api.delete(`/study-plans/${id}`).then(res => res.data)
};

export const atsApi = {
  scan: (data) => api.post('/ats/scan', data).then(res => res.data),
  saveScans: (data) => api.post('/ats/scans', data).then(res => res.data),
  getScans: (params) => api.get('/ats/scans', { params }).then(res => res.data),
  getScanById: (id) => api.get(`/ats/scans/${id}`).then(res => res.data),
  deleteScan: (id) => api.delete(`/ats/scans/${id}`).then(res => res.data),
  attachToJob: (id, jobId) => api.patch(`/ats/scans/${id}/attach-job`, { job_id: jobId }).then(res => res.data),
};

export default api;
