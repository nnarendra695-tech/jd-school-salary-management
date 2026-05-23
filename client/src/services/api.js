import axios from 'axios';

/**
 * Normalize API base URL — must end with /api
 * Wrong:  https://xxx.onrender.com  → requests go to /auth/login (404)
 * Correct: https://xxx.onrender.com/api → /api/auth/login
 */
const normalizeApiUrl = (url) => {
  if (!url || url === '/api') return '/api';
  const trimmed = url.replace(/\/+$/, '');
  if (trimmed.endsWith('/api')) return trimmed;
  if (trimmed.startsWith('http')) return `${trimmed}/api`;
  return trimmed;
};

const API_URL = normalizeApiUrl(import.meta.env.VITE_API_URL);

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to requests
api.interceptors.request.use((config) => {
  const admin = JSON.parse(localStorage.getItem('admin') || 'null');
  if (admin?.token) {
    config.headers.Authorization = `Bearer ${admin.token}`;
  }
  return config;
});

// Handle auth errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('admin');
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;

// Auth
export const loginAPI = (data) => api.post('/auth/login', data);
export const getMeAPI = () => api.get('/auth/me');

// Employees
export const getEmployeesAPI = (params) => api.get('/employees', { params });
export const getEmployeeAPI = (id) => api.get(`/employees/${id}`);
export const createEmployeeAPI = (data) => api.post('/employees', data);
export const updateEmployeeAPI = (id, data) => api.put(`/employees/${id}`, data);
export const deleteEmployeeAPI = (id) => api.delete(`/employees/${id}`);

// Attendance
export const markAttendanceAPI = (data) => api.post('/attendance', data);
export const bulkAttendanceAPI = (data) => api.post('/attendance/bulk', data);
export const getAttendanceAPI = (params) => api.get('/attendance', { params });
export const getAttendanceSummaryAPI = (month, year) =>
  api.get(`/attendance/summary/${month}/${year}`);

// Leave
export const getLeavesAPI = (params) => api.get('/leave', { params });
export const createLeaveAPI = (data) => api.post('/leave', data);
export const updateLeaveStatusAPI = (id, status) =>
  api.put(`/leave/${id}/status`, { status });
export const deleteLeaveAPI = (id) => api.delete(`/leave/${id}`);

// Salary
export const getSalariesAPI = (params) => api.get('/salary', { params });
export const getSalaryAPI = (id) => api.get(`/salary/${id}`);
export const calculateSalaryAPI = (data) => api.post('/salary/calculate', data);
export const calculateAllSalariesAPI = (data) => api.post('/salary/calculate-all', data);
export const markSalaryPaidAPI = (id) => api.put(`/salary/${id}/pay`);

// Bonus & Deduction
export const getBonusDeductionsAPI = (params) => api.get('/bonus-deduction', { params });
export const createBonusDeductionAPI = (data) => api.post('/bonus-deduction', data);
export const deleteBonusDeductionAPI = (id) => api.delete(`/bonus-deduction/${id}`);

// Dashboard
export const getDashboardStatsAPI = (params) => api.get('/dashboard/stats', { params });

// Reports
export const getMonthlySalaryReportAPI = (params) => api.get('/reports/salary', { params });
export const getAttendanceReportAPI = (params) => api.get('/reports/attendance', { params });
export const getEmployeeSalaryReportAPI = (params) =>
  api.get('/reports/employee-salary', { params });

// Settings
export const getSettingsAPI = () => api.get('/settings');
export const updateSettingsAPI = (data) => api.put('/settings', data);

// Payslip
export const getPayslipDataAPI = (id) => api.get(`/payslip/${id}`);
export const downloadPayslipPDF = (id) =>
  api.get(`/payslip/${id}/pdf`, { responseType: 'blob' });
