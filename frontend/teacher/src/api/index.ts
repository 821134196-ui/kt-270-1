import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const idemKey = config.headers['x-idempotency-key'];
  if (!idemKey && (config.method === 'post' || config.method === 'put')) {
    config.headers['x-idempotency-key'] = `key-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }
  return config;
});

export default api;

export const courseApi = {
  listRelations: (params: any) => api.get('/course/relations', { params }),
  listRepertoires: (params: any) => api.get('/course/repertoires', { params }),
  listGradeLevels: (params: any) => api.get('/course/grade-levels', { params }),
  listLessons: (params: any) => api.get('/course/lessons', { params }),
};

export const assignmentApi = {
  list: (params: any) => api.get('/assignment', { params }),
  get: (id: string) => api.get(`/assignment/${id}`),
  create: (data: any) => api.post('/assignment', data),
  publish: (id: string) => api.post(`/assignment/${id}/publish`),
  listSubmissions: (params: any) => api.get('/assignment/submissions', { params }),
  getSubmission: (id: string) => api.get(`/assignment/submissions/${id}`),
};

export const mediaApi = {
  listComments: (params: any) => api.get('/media/comments', { params }),
  createComment: (data: any) => api.post('/media/comments', data),
  updateComment: (id: string, data: any) => api.put(`/media/comments/${id}`, data),
  deleteComment: (id: string) => api.delete(`/media/comments/${id}`),
  createReview: (data: any) => api.post('/media/reviews', data),
  getReview: (id: string) => api.get(`/media/reviews/${id}`),
};

export const accountApi = {
  deductLesson: (data: any, idemKey: string) =>
    api.post('/account/transactions/deduct', data, { headers: { 'x-idempotency-key': idemKey } }),
  checkLowBalance: (studentProfileId: string) =>
    api.get('/account/alerts/low-balance', { params: { studentProfileId } }),
};

export const progressApi = {
  getDashboard: (studentProfileId: string) =>
    api.get('/progress/dashboard', { params: { studentProfileId } }),
  getWeeklyReports: (studentProfileId: string, limit = 4) =>
    api.get('/progress/weekly-reports', { params: { studentProfileId, limit } }),
};

export const messageApi = {
  list: (params: any) => api.get('/message', { params }),
  getUnreadCount: (receiverId: string) =>
    api.get('/message/unread-count', { params: { receiverId } }),
};
