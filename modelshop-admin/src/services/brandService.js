import api from '../configs/axios';
import { API_ENDPOINTS } from '../configs/constants';

const brandService = {
  getAllBrands: () => api.get(API_ENDPOINTS.BRANDS),
  getBrandById: (id) => api.get(`${API_ENDPOINTS.BRANDS}/${id}`),
  createBrand: (brandData) => api.post(API_ENDPOINTS.BRANDS, brandData),
  updateBrand: (id, brandData) => api.put(`${API_ENDPOINTS.BRANDS}/${id}`, brandData),
  deleteBrand: (id) => api.delete(`${API_ENDPOINTS.BRANDS}/${id}`),
};

export default brandService;
