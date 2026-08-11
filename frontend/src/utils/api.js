import axios from 'axios';

// Axios instance with base URL
const api = axios.create({ baseURL: '/api' });

// Attach JWT token to every request
api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('educonnect_token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

// Handle 401 globally — redirect to login
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('educonnect_token');
      localStorage.removeItem('educonnect_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;
