// src/api/leaveApi.js
import api from './api';

// Use relative path so the Vite proxy handles it
const API_BASE = "/api";

export const leaveApi = {
  // Get all teachers for dropdown
  getAllTeachers: () => api.get(`${API_BASE}/leave/teachers`),

  // Submit a leave request (with PDF file upload)
  submitRequest: (formData) => api.post(`${API_BASE}/leave/request`, formData),

  // Student: get my own leave requests
  getMyRequests: () => api.get(`${API_BASE}/leave/my-requests`),

  // Teacher: get pending leave requests
  getPendingForTeacher: () => api.get(`${API_BASE}/leave/teacher/pending`),

  // Teacher: approve a leave request
  approveRequest: (id) => api.put(`${API_BASE}/leave/${id}/approve`),

  getApprovedForTeacher: () => api.get(`${API_BASE}/leave/teacher/approved`),

  // Teacher: reject a leave request with reason
  rejectRequest: (id, reason) => api.put(`${API_BASE}/leave/${id}/reject`, null, {
    params: { reason }
  }),

  // Teacher: mark attendance (true/false) for a leave request
  markAttendance: (requestId, attended) => api.put(`${API_BASE}/leave/${requestId}/attendance`, null, {
    params: { attended }
  }),

  // Teacher: export all approved leaves to Excel
  exportApproved: () => api.get(`${API_BASE}/leave/teacher/export`, {
    responseType: 'blob'
  }),

  // Polling endpoint for notifications
  getNotifications: () => api.get(`${API_BASE}/leave/notifications`),

  // Download the uploaded PDF leave letter
  downloadLeaveLetter: (requestId) => api.get(`${API_BASE}/leave/download/${requestId}`, {
    responseType: 'blob'
  }),

  // AI Summary for a leave request
  getAiSummary: (requestId) => api.get(`${API_BASE}/leave/${requestId}/ai-summary`),

  // AI Suggestion for a leave request
  getAiSuggestion: (requestId) => api.get(`${API_BASE}/leave/${requestId}/ai-suggestion`),
};