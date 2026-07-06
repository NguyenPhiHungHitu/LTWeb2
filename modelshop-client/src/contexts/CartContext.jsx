import React, { createContext, useState, useEffect } from 'react';
import voucherService from '../services/voucherService';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    const saved = localStorage.getItem('cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [promoCode, setPromoCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [activeVoucher, setActiveVoucher] = useState(null);

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (product, quantity = 1) => {
    setCartItems((prevItems) => {
      const existing = prevItems.find((item) => item.id === product.id);
      const newQty = (existing ? existing.quantity : 0) + quantity;
      const finalQty = product.stock === undefined ? newQty : Math.min(newQty, product.stock);

      if (existing) {
        return prevItems.map((item) =>
          item.id === product.id ? { ...item, quantity: finalQty } : item
        );
      }
      return [...prevItems, {
        id: product.id,
        name: product.name,
        price: product.discountPercent > 0 
          ? Math.round(product.price * (1 - product.discountPercent / 100))
          : product.price,
        imageUrl: product.imageUrl,
        stock: product.stock,
        brandName: product.brandName,
        scale: product.scale,
        quantity: finalQty
      }];
    });
  };

  const updateQuantity = (id, quantity) => {
    setCartItems((prevItems) =>
      prevItems.map((item) => {
        if (item.id === id) {
          const finalQty = item.stock === undefined ? quantity : Math.min(quantity, item.stock);
          return { ...item, quantity: Math.max(1, finalQty) };
        }
        return item;
      })
    );
  };

  const removeFromCart = (id) => {
    setCartItems((prevItems) => prevItems.filter((item) => item.id !== id));
  };

  const clearCart = () => {
    setCartItems([]);
    setPromoCode('');
    setDiscount(0);
    setActiveVoucher(null);
  };

  const getSubtotal = () => {
    return cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  };

  const getCartCount = () => {
    return cartItems.reduce((count, item) => count + item.quantity, 0);
  };

  const applyPromo = async (code) => {
    if (!code || !code.trim()) {
      return { success: false, message: 'Vui lòng nhập mã giảm giá!' };
    }
    try {
      const res = await voucherService.getVoucherByCode(code.toUpperCase().trim());
      const voucher = res.data?.data;
      if (!voucher || !voucher.active) {
        return { success: false, message: 'Mã giảm giá không tồn tại hoặc đã bị tắt!' };
      }
      
      const isExpired = new Date(voucher.expiryDate) < new Date();
      if (isExpired) {
        return { success: false, message: 'Mã giảm giá đã hết hạn sử dụng!' };
      }
      
      const subtotal = getSubtotal();
      if (subtotal < voucher.minOrderAmount) {
        return { 
          success: false, 
          message: `Mã ${voucher.code} yêu cầu đơn hàng tối thiểu từ ${voucher.minOrderAmount.toLocaleString('vi-VN')} ₫!` 
        };
      }
      
      setPromoCode(voucher.code);
      if (voucher.discountType === 'PERCENT') {
        setDiscount(Math.round(subtotal * (voucher.discountAmount / 100.0)));
      } else {
        setDiscount(voucher.discountAmount);
      }
      setActiveVoucher(voucher);
      return { success: true };
    } catch (err) {
      console.error('Failed to validate voucher code via API', err);
      setPromoCode('');
      setDiscount(0);
      setActiveVoucher(null);
      return { success: false, message: 'Mã giảm giá không hợp lệ hoặc không tồn tại!' };
    }
  };

  // Re-calculate discount when cart item quantities change
  useEffect(() => {
    if (activeVoucher) {
      const subtotal = getSubtotal();
      if (subtotal >= activeVoucher.minOrderAmount) {
        if (activeVoucher.discountType === 'PERCENT') {
          setDiscount(Math.round(subtotal * (activeVoucher.discountAmount / 100.0)));
        } else {
          setDiscount(activeVoucher.discountAmount);
        }
        setPromoCode(activeVoucher.code);
      } else {
        // Automatically drop voucher if subtotal is below minimum spend requirement
        setPromoCode('');
        setDiscount(0);
        setActiveVoucher(null);
      }
    } else {
      setPromoCode('');
      setDiscount(0);
    }
  }, [cartItems, activeVoucher]);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        promoCode,
        discount,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        getSubtotal,
        getCartCount,
        applyPromo
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
