import api from '../configs/axios';
import { API_ENDPOINTS } from '../configs/constants';

const productService = {
  getAllProducts: () => api.get(API_ENDPOINTS.PRODUCTS),
  getProductById: (id) => api.get(`${API_ENDPOINTS.PRODUCTS}/${id}`),
  createProduct: (productData) => api.post(API_ENDPOINTS.PRODUCTS, productData),
  updateProduct: (id, productData) => api.put(`${API_ENDPOINTS.PRODUCTS}/${id}`, productData),
  deleteProduct: (id) => api.delete(`${API_ENDPOINTS.PRODUCTS}/${id}`),
  searchProducts: (query) => api.get(`${API_ENDPOINTS.PRODUCTS}/search?q=${query}`),
  uploadImage: (formData) => api.post('/api/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }),
};

export default productService;
