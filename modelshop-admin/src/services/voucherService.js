import api from '../configs/axios';
import { API_ENDPOINTS } from '../configs/constants';

const voucherService = {
  getAllVouchers: () => api.get(API_ENDPOINTS.VOUCHERS),
  getVoucherById: (id) => api.get(`${API_ENDPOINTS.VOUCHERS}/${id}`),
  getVoucherByCode: (code) => api.get(`${API_ENDPOINTS.VOUCHERS}/code/${code}`),
  createVoucher: (voucherData) => api.post(API_ENDPOINTS.VOUCHERS, voucherData),
  deleteVoucher: (id) => api.delete(`${API_ENDPOINTS.VOUCHERS}/${id}`)
};

export default voucherService;
