import api from '../configs/axios';

const productService = {
  getAllProducts: () => api.get('/products'),
  getProductById: (id) => api.get(`/products/${id}`),
  getProductsByCategory: (categoryId) => api.get(`/products/category/${categoryId}`),
  getProductsByBrand: (brandId) => api.get(`/products/brand/${brandId}`),
  searchProducts: (q) => api.get(`/products/search?q=${q}`),
  getFeaturedProducts: () => api.get('/products/featured'),
  getBestSellers: () => api.get('/products/best-sellers'),
  getPromoProducts: () => api.get('/products/promotions'),
  getAllCategories: () => api.get('/categories'),
  getAllBrands: () => api.get('/brands'),
  rateProduct: (id, stars) => api.post(`/products/${id}/rate?stars=${stars}`)
};

export default productService;
