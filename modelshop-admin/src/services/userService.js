import api from '../configs/axios';
import { API_ENDPOINTS } from '../configs/constants';

const userService = {
  getAllUsers: () => api.get(API_ENDPOINTS.USERS),
  toggleUserActive: (id) => api.put(`${API_ENDPOINTS.USERS}/${id}/toggle-active`),
};

export default userService;
