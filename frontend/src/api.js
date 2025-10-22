import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
});

// ---------------------- Interceptors ----------------------

// Attach token dynamically (separate for admin/user)
api.interceptors.request.use((config) => {
  const isAdminRoute = config.url?.includes('/admin/');
  const token = isAdminRoute
    ? localStorage.getItem('adminToken')
    : localStorage.getItem('token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle unauthorized errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const isAdminRoute = error.config.url?.includes('/admin/');

      if (isAdminRoute) {
        localStorage.removeItem('adminToken');
        window.location.href = '/admin/login';
      } else {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ---------------------- Citizen APIs ----------------------
export const authAPI = {
  login: (credentials) => api.post('/api/auth/login', credentials),
  signup: (userData) => api.post('/api/auth/signup', userData),
};

export const complaintsAPI = {
  create: (formData) =>
    api.post('/api/complaints', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getAll: () => api.get('/api/complaints'),
  getById: (id) => api.get(`/api/complaints/${id}`),
  getMine: () => api.get('/api/complaints/my'),
  updateStatus: (id, status) =>
    api.patch(`/api/complaints/${id}/status`, { status }),
  support: (id) => api.patch(`/api/complaints/${id}/support`),
  delete: (id) => api.delete(`/api/complaints/${id}`),
};

export const dashboardAPI = {
  getStats: () => api.get('/api/dashboard/stats'),
  getTrending: () => api.get('/api/dashboard/trending'),
  getCategories: () => api.get('/api/dashboard/categories'),
};

export const leaderboardAPI = {
  getTopIssues: () => api.get('/api/leaderboard/issues'),
  getDepartments: () => api.get('/api/leaderboard/departments'),
};

// ---------------------- Admin APIs ----------------------
export const adminAuthAPI = {
  login: (credentials) => api.post('/api/admin/login', credentials),
};

export const adminDashboardAPI = {
  getStats: () => api.get('/api/admin/dashboard/stats'),
};

export const adminUsersAPI = {
  getAll: () => api.get('/api/admin/users'),
  getById: (id) => api.get(`/api/admin/users/${id}`),
  delete: (id) => api.delete(`/api/admin/users/${id}`),
};

export const adminComplaintsAPI = {
  getAll: () => api.get('/api/admin/complaints'),
  getById: (id) => api.get(`/api/admin/complaints/${id}`),
  updateStatus: (id, status) =>
    api.patch(`/api/admin/complaints/${id}/status`, { status }),
  delete: (id) => api.delete(`/api/admin/complaints/${id}`),

  // ✅ Handle status updates with image uploads (PUT)
  updateStatusWithImage: (id, formData) =>
    api.put(`/api/admin/complaints/${id}/status`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  // ✅ Upload resolved image (POST)
  uploadResolvedImage: (id, formData) =>
    api.post(`/api/admin/complaints/${id}/resolved-image`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
};

export const adminDepartmentsAPI = {
  getAll: () => api.get('/api/admin/departments'),
  getById: (id) => api.get(`/api/admin/departments/${id}`),
  create: (data) => api.post('/api/admin/departments', data),
  update: (id, data) => api.patch(`/api/admin/departments/${id}`, data),
  delete: (id) => api.delete(`/api/admin/departments/${id}`),
};

export default api;
