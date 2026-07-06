import api from '../configs/axios';

const bannerService = {
  getAllBanners: () => api.get('/api/banners/all'),
  getActiveBanners: () => api.get('/api/banners'),
  createBanner: (bannerData) => api.post('/api/banners', bannerData),
  updateBanner: (id, bannerData) => api.put(`/api/banners/${id}`, bannerData),
  deleteBanner: (id) => api.delete(`/api/banners/${id}`),
  toggleActive: (id) => api.put(`/api/banners/${id}/toggle-active`),
};

export default bannerService;
