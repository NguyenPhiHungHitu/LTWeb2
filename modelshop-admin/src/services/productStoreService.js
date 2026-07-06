import api from '../configs/axios';
import { API_ENDPOINTS } from '../configs/constants';

const productStoreService = {
  getAllProductStores: () => api.get(API_ENDPOINTS.PRODUCT_STORES),
  getProductStoreById: (id) => api.get(`${API_ENDPOINTS.PRODUCT_STORES}/${id}`),
  createProductStore: (storeData) => api.post(API_ENDPOINTS.PRODUCT_STORES, storeData),
  updateProductStore: (id, storeData) => api.put(`${API_ENDPOINTS.PRODUCT_STORES}/${id}`, storeData),
  deleteProductStore: (id) => api.delete(`${API_ENDPOINTS.PRODUCT_STORES}/${id}`),
};

export default productStoreService;
