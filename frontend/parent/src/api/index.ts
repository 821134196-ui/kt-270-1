import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

export default api;

export const parentApi = {
  listMyChildren: () => api.get('/course/parent/children'),
};

export const courseApi = {
  getStudentTeacher: (studentProfileId: string) =>
    api.get('/course/relations/student-teacher', { params: { studentProfileId } }),
  listLessons: (studentProfileId: string, params: any) =>
    api.get('/course/lessons', { params: { studentProfileId, ...params } }),
};

export const assignmentApi = {
  listStudentAssignments: (studentProfileId: string, params: any) =>
    api.get('/assignment/student', { params: { studentProfileId, ...params } }),
  getAssignment: (id: string) => api.get(`/assignment/${id}`),
  listStudentSubmissions: (studentProfileId: string, params: any) =>
    api.get('/assignment/submissions/student', { params: { studentProfileId, ...params } }),
  getSubmission: (id: string) => api.get(`/assignment/submissions/${id}`),
};

export const mediaApi = {
  listComments: (mediaId: string) => api.get('/media/comments', { params: { mediaId } }),
  getReview: (submissionId: string) => api.get(`/media/reviews/by-submission/${submissionId}`),
};

export const accountApi = {
  getStudentAccount: (studentProfileId: string) =>
    api.get('/account/student', { params: { studentProfileId } }),
  listStudentTransactions: (studentProfileId: string, params: any) =>
    api.get('/account/transactions/student', { params: { studentProfileId, ...params } }),
  listStudentPackages: (studentProfileId: string) =>
    api.get('/account/packages/student', { params: { studentProfileId } }),
};

export const progressApi = {
  getStudentDashboard: (studentProfileId: string) =>
    api.get('/progress/dashboard', { params: { studentProfileId } }),
  getPracticeCurve: (studentProfileId: string, days = 30) =>
    api.get('/progress/practice-curve', { params: { studentProfileId, days } }),
  getRepertoireMastery: (studentProfileId: string) =>
    api.get('/progress/repertoire-mastery', { params: { studentProfileId } }),
  getGradeProgress: (studentProfileId: string) =>
    api.get('/progress/grade-progress', { params: { studentProfileId } }),
  listWeeklyReports: (studentProfileId: string, limit = 8) =>
    api.get('/progress/weekly-reports', { params: { studentProfileId, limit } }),
};

export const messageApi = {
  listMessages: (studentProfileId: string, params: any) =>
    api.get('/message/student', { params: { studentProfileId, ...params } }),
};
