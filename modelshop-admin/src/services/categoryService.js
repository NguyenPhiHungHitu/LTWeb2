import api from '../configs/axios';
import { API_ENDPOINTS } from '../configs/constants';

const categoryService = {
  getAllCategories: () => api.get(API_ENDPOINTS.CATEGORIES),
  getCategoryById: (id) => api.get(`${API_ENDPOINTS.CATEGORIES}/${id}`),
  createCategory: (categoryData) => api.post(API_ENDPOINTS.CATEGORIES, categoryData),
  updateCategory: (id, categoryData) => api.put(`${API_ENDPOINTS.CATEGORIES}/${id}`, categoryData),
  deleteCategory: (id) => api.delete(`${API_ENDPOINTS.CATEGORIES}/${id}`),
};

export default categoryService;
