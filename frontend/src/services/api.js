import axios from 'axios';
import { API_BASE_URL, TOKEN_STORAGE_KEY } from '../constants/config';

export { TOKEN_STORAGE_KEY };

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // Generous timeout to handle Render free-tier cold starts gracefully
});

// Automatically attach JWT from localStorage to every outgoing request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  signup: (payload) => api.post('/auth/signup', payload),
  login: (payload) => api.post('/auth/login', payload),
  getMe: () => api.get('/auth/me'),
  updateProfile: (payload) => api.patch('/auth/profile', payload),
  changePassword: (payload) => api.patch('/auth/change-password', payload),
};

export const postsAPI = {
  getPosts: ({ cursor = null, limit = 10 } = {}) => {
    const params = { limit };
    if (cursor) {
      params.cursor = cursor;
    }
    return api.get('/posts', { params });
  },
  getMyPosts: () => api.get('/posts/mine'),
  createPost: (formData) =>
    api.post('/posts', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  deletePost: (postId) => api.delete(`/posts/${postId}`),
  toggleLike: (postId) => api.patch(`/posts/${postId}/like`),
  addComment: (postId, text) => api.post(`/posts/${postId}/comments`, { text }),
};

export default api;
