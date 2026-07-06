import api from '../configs/axios';
import { API_ENDPOINTS } from '../configs/constants';

const authService = {
  login: (username, password) => api.post(API_ENDPOINTS.LOGIN, { username, password }),
  getCurrentUser: () => api.get(`${API_ENDPOINTS.USERS}/me`),
};

export default authService;
