export const API_ENDPOINTS = {
  LOGIN: '/api/auth/login',
  REGISTER: '/api/auth/register',
  PRODUCTS: '/api/products',
  CATEGORIES: '/api/categories',
  BRANDS: '/api/brands',
  ORDERS: '/api/orders',
  USERS: '/api/users',
  TOPICS: '/api/topics',
  POSTS: '/api/posts',
  CONTACTS: '/api/contacts',
  PRODUCT_STORES: '/api/product-stores',
  VOUCHERS: '/api/vouchers',
};

export const ORDER_STATUSES = {
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  SHIPPED: 'SHIPPED',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
};

export const ORDER_STATUS_LABELS = {
  PENDING: 'Chờ Duyệt',
  CONFIRMED: 'Đã Xác Nhận',
  SHIPPED: 'Đang Giao',
  DELIVERED: 'Đã Giao',
  CANCELLED: 'Đã Hủy',
};

export const ROLES = {
  ADMIN: 'ROLE_ADMIN',
  USER: 'ROLE_USER',
};
