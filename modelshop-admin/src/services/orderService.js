import api from '../configs/axios';
import { API_ENDPOINTS } from '../configs/constants';

const orderService = {
  getAllOrders: () => api.get(API_ENDPOINTS.ORDERS),
  getOrderById: (id) => api.get(`${API_ENDPOINTS.ORDERS}/${id}`),
  updateOrderStatus: (id, status) => api.put(`${API_ENDPOINTS.ORDERS}/${id}/status?status=${status}`),
};

export default orderService;
