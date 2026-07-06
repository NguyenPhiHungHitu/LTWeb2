import api from '../configs/axios';

const voucherService = {
  getVoucherByCode: (code) => api.get(`/vouchers/code/${code}`)
};

export default voucherService;
