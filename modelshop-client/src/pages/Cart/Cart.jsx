import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useCart from '../../hooks/useCart';
import { AuthContext } from '../../contexts/AuthContext';
import { formatCurrency } from '../../utils/formatters';
import { DEFAULT_SHIPPING_FEE } from '../../configs/constants';
import CartItem from '../../components/specific/CartItem';
import Breadcrumb from '../../components/layout/Breadcrumb';
import { Trash2, ArrowRight, ShieldAlert, ShoppingBag } from 'lucide-react';

const Cart = () => {
  const { cartItems, discount, promoCode, applyPromo, clearCart, getSubtotal } = useCart();
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();

  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState('');
  const [promoSuccess, setPromoSuccess] = useState('');

  const subtotal = getSubtotal();
  const shippingFee = subtotal > 0 ? DEFAULT_SHIPPING_FEE : 0;
  const total = Math.max(0, subtotal + shippingFee - discount);

  const handleApplyPromo = async (e) => {
    e.preventDefault();
    setPromoError('');
    setPromoSuccess('');
    if (!promoInput.trim()) return;

    if (!token) {
      setPromoError('Vui lòng đăng nhập để áp dụng mã giảm giá!');
      return;
    }

    const result = await applyPromo(promoInput);
    if (result.success) {
      setPromoSuccess('Áp dụng mã giảm giá thành công!');
    } else {
      setPromoError(result.message || 'Mã giảm giá không hợp lệ hoặc chưa đủ điều kiện!');
    }
  };

  const handleCheckoutClick = () => {
    if (!token) {
      alert('Vui lòng đăng nhập để thực hiện thanh toán!');
      navigate('/login');
    } else {
      navigate('/checkout');
    }
  };

  return (
    <div>
      <Breadcrumb items={[{ label: 'Giỏ hàng của bạn', path: '/cart' }]} />

      <h2 style={{ fontSize: '28px', fontWeight: '800', marginBottom: '24px', fontFamily: 'var(--font-family-title)' }}>
        Giỏ Hàng Của Bạn
      </h2>

      {cartItems.length === 0 ? (
        <div className="glass-card" style={{
          padding: '64px 32px',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '20px'
        }}>
          <div style={{
            background: 'rgba(255,255,255,0.02)',
            padding: '20px',
            borderRadius: '50%',
            color: 'var(--text-muted)'
          }}>
            <ShoppingBag size={48} />
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>
            Giỏ hàng của bạn đang trống.
          </p>
          <Link to="/shop" className="btn btn-primary" style={{ padding: '12px 32px' }}>
            Mua sắm mô hình ngay
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', gap: '32px', flexWrap: 'wrap' }} className="cart-container">
          {/* Left panel: List items */}
          <div style={{ flex: '2', minWidth: '300px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                Bạn đang có <strong style={{ color: '#fff' }}>{cartItems.length}</strong> mô hình trong giỏ
              </span>
              
              <button 
                onClick={clearCart}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '13px',
                  fontWeight: '600',
                  transition: 'all 0.2s'
                }}
                onMouseOver={(e) => e.currentTarget.style.color = 'var(--danger)'}
                onMouseOut={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
              >
                <Trash2 size={14} />
                Xóa tất cả
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {cartItems.map((item) => (
                <CartItem key={item.id} item={item} />
              ))}
            </div>

            {/* Note alert */}
            <div className="glass-card" style={{
              padding: '16px 20px',
              border: '1px solid rgba(0, 245, 212, 0.1)',
              background: 'rgba(0, 245, 212, 0.01)',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              fontSize: '13px',
              color: 'var(--secondary)'
            }}>
              <ShieldAlert size={18} />
              <span>Chính sách: Đổi trả miễn phí trong vòng 7 ngày nếu có lỗi từ nhà sản xuất.</span>
            </div>
          </div>

          {/* Right panel: Checkout Summary */}
          <div style={{ flex: '1', minWidth: '300px' }}>
            <div className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px', position: 'sticky', top: '100px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '800', borderBottom: '1px solid var(--glass-border)', paddingBottom: '12px', fontFamily: 'var(--font-family-title)' }}>
                TỔNG ĐƠN HÀNG
              </h3>

              {/* Cost specifications */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Tạm tính:</span>
                  <span style={{ fontWeight: '600', color: '#fff' }}>{formatCurrency(subtotal)}</span>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Phí vận chuyển:</span>
                  <span style={{ fontWeight: '600', color: '#fff' }}>{formatCurrency(shippingFee)}</span>
                </div>

                {discount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--success)' }}>
                    <span>Giảm giá ({promoCode}):</span>
                    <span style={{ fontWeight: '700' }}>-{formatCurrency(discount)}</span>
                  </div>
                )}

                <hr style={{ border: 'none', borderTop: '1px solid var(--glass-border)', margin: '4px 0' }} />

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: '800', fontSize: '15px' }}>Tổng thanh toán:</span>
                  <span style={{
                    fontSize: '20px',
                    fontWeight: '800',
                    color: 'var(--accent)',
                    fontFamily: 'var(--font-family-title)'
                  }}>
                    {formatCurrency(total)}
                  </span>
                </div>
              </div>

              {/* Promo input field */}
              <form onSubmit={handleApplyPromo} style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderTop: '1px solid var(--glass-border)', paddingTop: '16px' }}>
                <label className="form-label" style={{ fontSize: '11px' }}>Mã giảm giá</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Ví dụ: WELCOME10"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    style={{ padding: '10px 14px', textTransform: 'uppercase' }}
                  />
                  <button type="submit" className="btn btn-secondary" style={{ padding: '0 16px', fontSize: '13px' }}>
                    Áp dụng
                  </button>
                </div>
                {promoError && <span style={{ color: 'var(--danger)', fontSize: '11px', fontWeight: '600' }}>{promoError}</span>}
                {promoSuccess && <span style={{ color: 'var(--success)', fontSize: '11px', fontWeight: '600' }}>{promoSuccess}</span>}
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div>Gợi ý 1: Nhập <strong style={{ color: 'var(--secondary)' }}>WELCOME10</strong> để giảm 10% tổng tiền sản phẩm.</div>
                  <div>Gợi ý 2: Nhập <strong style={{ color: 'var(--secondary)' }}>HUNGMHSHOP50K</strong> để giảm 50.000 đ (đơn hàng từ 300.000 đ).</div>
                </div>
              </form>

              {/* Checkout Trigger */}
              <button 
                onClick={handleCheckoutClick}
                className="btn btn-primary" 
                style={{ width: '100%', padding: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '8px' }}
              >
                <span>TIẾN HÀNH THANH TOÁN</span>
                <ArrowRight size={16} />
              </button>

              <Link to="/shop" style={{ textAlign: 'center', fontSize: '13px', color: 'var(--text-secondary)', display: 'block' }} onMouseOver={(e) => e.target.style.color = '#fff'} onMouseOut={(e) => e.target.style.color = 'var(--text-secondary)'}>
                Tiếp tục mua sắm mô hình
              </Link>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 968px) {
          .cart-container {
            flex-direction: column !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Cart;
