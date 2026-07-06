import api from '../configs/axios';

const authService = {
  login: (username, password) => api.post('/auth/login', { username, password }),
  register: (registerData) => api.post('/auth/register', registerData),
  getCurrentUser: () => api.get('/users/me'),
  updateProfile: (details) => api.put('/users/me', details)
};

export default authService;
