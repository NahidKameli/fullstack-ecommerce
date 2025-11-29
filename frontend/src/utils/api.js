import axios from 'axios';

// ✅ برای API calls
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// ✅ برای تصاویر (export می‌کنیم)
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

console.log('🔍 API URL:', API_URL);
console.log('🖼️ Base URL for images:', API_BASE_URL);

const api = axios.create({
  baseURL: API_URL,  // ← برای /courses, /events, etc.
  withCredentials: true,
});

// ✅ Request Interceptor
api.interceptors.request.use(
  (config) => {
    console.log('📤 Request:', config.method.toUpperCase(), config.url);
    
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    } else {
      config.headers['Content-Type'] = 'application/json';
    }
    
    return config;
  },
  (error) => Promise.reject(error)
);

// ✅ Response Interceptor
api.interceptors.response.use(
  (response) => {
    console.log('📥 Response:', response.status, response.config.url);
    return response;
  },
  (error) => {
    console.error('❌ Response Error:', error.response?.status, error.config?.url);
    
    if (error.response?.status === 401) {
      console.warn('⚠️ Unauthorized - Token expired');
    } else if (error.response?.status === 404) {
      console.warn('⚠️ Not Found - Resource not found');
    }
    
    return Promise.reject(error);
  }
);

export default api;
