export const calculateSubtotal = (cartItems) => {
  return cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
};

export const calculateDiscount = (promoCode, subtotal) => {
  if (!promoCode) return 0;
  const code = promoCode.toUpperCase().trim();
  if (code === 'WELCOME10') {
    return Math.round(subtotal * 0.1);
  }
  if (code === 'HUNGMHSHOP50K' && subtotal >= 300000) {
    return 50000;
  }
  return 0;
};

export const validatePromoCode = (promoCode, subtotal) => {
  if (!promoCode) return { valid: false, message: 'Vui lòng nhập mã giảm giá!' };
  const code = promoCode.toUpperCase().trim();
  if (code === 'WELCOME10') {
    return { valid: true, discount: Math.round(subtotal * 0.1) };
  }
  if (code === 'HUNGMHSHOP50K') {
    if (subtotal < 300000) {
      return { valid: false, message: 'Mã HUNGMHSHOP50K yêu cầu đơn hàng tối thiểu từ 300.000 đ!' };
    }
    return { valid: true, discount: 50000 };
  }
  return { valid: false, message: 'Mã giảm giá không tồn tại!' };
};
