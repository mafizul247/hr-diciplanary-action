import axios from 'axios';

const axiosSecure = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
});

axiosSecure.interceptors.request.use((config) => {
  const token = localStorage.getItem('hr_disciplinary_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axiosSecure.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      localStorage.removeItem('hr_disciplinary_token');
      localStorage.removeItem('hr_disciplinary_user');
      // Full reload so the app re-evaluates auth state cleanly
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default axiosSecure;
