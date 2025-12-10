import axios from 'axios';
import useAuthStore from '../store/authStore';

const API_BASE_URL = 'http://localhost:8000/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add auth token
api.interceptors.request.use(
    (config) => {
        const token = useAuthStore.getState().getAccessToken();
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        if (error.response?.status === 401) {
            // Token expired or invalid
            useAuthStore.getState().logout();
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Authentication APIs
export const authAPI = {
    register: (data) => api.post('/auth/register/', data),
    login: (data) => api.post('/auth/login/', data),
    getCurrentUser: () => api.get('/auth/me/'),
    refreshToken: (refreshToken) => api.post('/auth/token/refresh/', { refresh: refreshToken }),
};

// Assignment APIs
export const assignmentAPI = {
    getAll: () => api.get('/assignments/'),
    getById: (id) => api.get(`/assignments/${id}/`),
    create: (data) => api.post('/assignments/', data),
    update: (id, data) => api.patch(`/assignments/${id}/`, data),
    delete: (id) => api.delete(`/assignments/${id}/`),
    getSubmissions: (id) => api.get(`/assignments/${id}/submissions/`),
    submit: (id, formData) => {
        return api.post(`/assignments/${id}/submit/`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
    },
    computeSimilarity: (id) => api.post(`/assignments/${id}/similarity/`),
};

// Submission APIs
export const submissionAPI = {
    getAll: () => api.get('/submissions/'),
    getById: (id) => api.get(`/submissions/${id}/`),
    analyze: (id) => api.post(`/submissions/${id}/analyze/`),
    getAnalysis: (id) => api.get(`/submissions/${id}/analysis/`),
    getSimilarity: (id) => api.get(`/submissions/${id}/similarity/`),
    submitReview: (id, data) => api.post(`/submissions/${id}/review/`, data),
};

// Dashboard APIs
export const dashboardAPI = {
    getStats: () => api.get('/dashboard/stats/'),
};

export default api;
