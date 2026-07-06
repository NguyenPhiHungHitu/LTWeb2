export const DEFAULT_SHIPPING_FEE = 30000;

export const ORDER_STATUS = {
  PENDING: { label: 'Chờ duyệt', color: 'var(--warning)' },
  CONFIRMED: { label: 'Đã duyệt', color: 'var(--primary)' },
  SHIPPED: { label: 'Đang giao hàng', color: 'var(--secondary)' },
  DELIVERED: { label: 'Hoàn thành', color: 'var(--success)' },
  CANCELLED: { label: 'Đã hủy', color: 'var(--danger)' }
};

export const PAYMENT_METHODS = {
  COD: 'COD',
  VNPAY: 'VNPAY'
};
