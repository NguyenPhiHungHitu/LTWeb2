import api from '../configs/axios';

const bannerService = {
  getActiveBanners: () => api.get('/banners'),
};

export default bannerService;
