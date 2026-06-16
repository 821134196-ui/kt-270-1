import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const idemKey = config.headers['x-idempotency-key'];
  if (!idemKey && (config.method === 'post' || config.method === 'put')) {
    config.headers['x-idempotency-key'] = `stu-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }
  return config;
});

export default api;

export const courseApi = {
  getMyTeacher: () => api.get('/course/relations/my-teacher'),
  listRepertoires: (params: any) => api.get('/course/repertoires', { params }),
  listGradeLevels: (params: any) => api.get('/course/grade-levels', { params }),
  listMyLessons: (params: any) => api.get('/course/lessons/mine', { params }),
};

export const assignmentApi = {
  listMyAssignments: (params: any) => api.get('/assignment/my', { params }),
  getAssignment: (id: string) => api.get(`/assignment/${id}`),
  startPractice: (assignmentId: string, data: any) =>
    api.post(`/assignment/${assignmentId}/practice`, data),
  endPractice: (practiceLogId: string, data: any) =>
    api.put(`/assignment/practice/${practiceLogId}`, data),
  submitPerformance: (assignmentId: string, data: any, idemKey: string) =>
    api.post(`/assignment/${assignmentId}/submit`, data, { headers: { 'x-idempotency-key': idemKey } }),
  getMySubmissions: (params: any) => api.get('/assignment/submissions/mine', { params }),
  getSubmission: (id: string) => api.get(`/assignment/submissions/${id}`),
};

export const mediaApi = {
  listComments: (mediaId: string) => api.get('/media/comments', { params: { mediaId } }),
  getReview: (submissionId: string) => api.get(`/media/reviews/by-submission/${submissionId}`),
  uploadMedia: (file: File, onProgress?: (p: number) => void) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/media/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (e) => onProgress?.(Math.round((e.loaded * 100) / (e.total || 1))),
    });
  },
};

export const accountApi = {
  getMyAccount: () => api.get('/account/mine'),
  listMyTransactions: (params: any) => api.get('/account/transactions/mine', { params }),
  listMyPackages: () => api.get('/account/packages/mine'),
  getExpiringAlert: () => api.get('/account/alerts/expiring'),
};

export const progressApi = {
  getMyDashboard: () => api.get('/progress/my-dashboard'),
  getPracticeCurve: (days = 30) => api.get('/progress/practice-curve', { params: { days } }),
  getRepertoireMastery: () => api.get('/progress/repertoire-mastery'),
  getGradeProgress: () => api.get('/progress/grade-progress'),
  listWeeklyReports: (limit = 8) => api.get('/progress/weekly-reports/mine', { params: { limit } }),
};

export const messageApi = {
  listMyMessages: (params: any) => api.get('/message/mine', { params }),
  getUnreadCount: () => api.get('/message/unread-count'),
  markAsRead: (id: string) => api.put(`/message/${id}/read`),
  listReminders: () => api.get('/message/reminders'),
  listAchievements: () => api.get('/message/achievements'),
};
