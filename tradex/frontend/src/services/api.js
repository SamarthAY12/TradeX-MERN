import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
});

// Attach JWT to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('tradex_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If the token expires/is invalid, log the user out on any 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('tradex_token');
      localStorage.removeItem('tradex_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;
