import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../../contexts/AuthContext';
import useCart from '../../hooks/useCart';
import orderService from '../../services/orderService';
import { formatCurrency } from '../../utils/formatters';
import { DEFAULT_SHIPPING_FEE, PAYMENT_METHODS } from '../../configs/constants';
import Breadcrumb from '../../components/layout/Breadcrumb';
import { CheckCircle, ShieldCheck } from 'lucide-react';

const Checkout = () => {
  const { user } = useContext(AuthContext);
  const { cartItems, discount, promoCode, clearCart, getSubtotal } = useCart();
  const navigate = useNavigate();

  // Redirect to cart if empty
  useEffect(() => {
    if (cartItems.length === 0) {
      navigate('/cart');
    }
  }, [cartItems, navigate]);

  // Form states
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    address: '',
    note: ''
  });

  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS.COD);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Autopopulate from user context
  useEffect(() => {
    if (user) {
      setFormData({
        fullName: user.fullName || '',
        phone: user.phone || '',
        address: user.address || '',
        note: ''
      });
    }
  }, [user]);

  const subtotal = getSubtotal();
  const shippingFee = subtotal > 0 ? DEFAULT_SHIPPING_FEE : 0;
  const total = Math.max(0, subtotal + shippingFee - discount);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');

    const { fullName, phone, address, note } = formData;

    if (!fullName.trim() || !phone.trim() || !address.trim()) {
      setError('Vui lòng nhập đầy đủ họ tên, số điện thoại và địa chỉ nhận hàng!');
      return;
    }

    setLoading(true);

    try {
      const orderItems = cartItems.map(item => ({
        productId: item.id,
        quantity: item.quantity
      }));

      const payload = {
        fullName: fullName.trim(),
        phone: phone.trim(),
        address: address.trim(),
        note: note.trim(),
        items: orderItems,
        promoCode: promoCode || null
      };

      if (paymentMethod === PAYMENT_METHODS.VNPAY) {
        // VNPay Simulation
        alert(`Hệ thống đang chuyển hướng mô phỏng sang cổng thanh toán VNPAY...\nSố tiền thanh toán: ${formatCurrency(total)}`);
      }

      const res = await orderService.createOrder(payload);

      if (res.data?.success) {
        alert('Đặt hàng thành công! Cảm ơn bạn đã mua sắm tại HungMHShop.');
        clearCart();
        navigate('/orders');
      } else {
        setError(res.data?.message || 'Có lỗi xảy ra khi tạo đơn hàng.');
      }
    } catch (err) {
      console.error('Failed to place order', err);
      setError(err.response?.data?.message || 'Không thể tiến hành đặt hàng. Vui lòng kiểm tra lại giỏ hàng và tồn kho.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Breadcrumb items={[
        { label: 'Giỏ hàng', path: '/cart' },
        { label: 'Thanh toán đơn hàng', path: '/checkout' }
      ]} />

      <h2 style={{ fontSize: '28px', fontWeight: '800', marginBottom: '24px', fontFamily: 'var(--font-family-title)' }}>
        Thanh Toán Đơn Hàng
      </h2>

      {error && (
        <div style={{
          padding: '16px',
          background: 'rgba(239, 68, 68, 0.1)',
          border: '1px solid rgba(239, 68, 68, 0.2)',
          borderRadius: '8px',
          color: 'var(--danger)',
          fontSize: '14px',
          marginBottom: '24px'
        }}>{error}</div>
      )}

      <form onSubmit={handlePlaceOrder} style={{ display: 'flex', gap: '32px', flexWrap: 'wrap' }} className="checkout-container">
        
        {/* Left Side: Delivery Details Form & Payment */}
        <div style={{ flex: '2', minWidth: '300px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Shipping Form Info */}
          <div className="glass-card" style={{ padding: '28px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '20px', fontFamily: 'var(--font-family-title)', color: 'var(--secondary)' }}>
              1. THÔNG TIN GIAO HÀNG
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Họ và tên người nhận *</label>
                <input
                  type="text"
                  name="fullName"
                  className="form-input"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  placeholder="Nhập họ và tên người nhận hàng"
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Số điện thoại liên hệ *</label>
                <input
                  type="text"
                  name="phone"
                  className="form-input"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="Số điện thoại di động người nhận"
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Địa chỉ nhận hàng *</label>
                <textarea
                  name="address"
                  className="form-input"
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành phố"
                  style={{ minHeight: '80px', resize: 'vertical' }}
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Ghi chú (Không bắt buộc)</label>
                <textarea
                  name="note"
                  className="form-input"
                  value={formData.note}
                  onChange={handleInputChange}
                  placeholder="Ví dụ: Giao hàng giờ hành chính, gọi điện trước khi giao..."
                  style={{ minHeight: '60px', resize: 'vertical' }}
                />
              </div>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div className="glass-card" style={{ padding: '28px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '20px', fontFamily: 'var(--font-family-title)', color: 'var(--secondary)' }}>
              2. PHƯƠNG THỨC THANH TOÁN
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {/* COD option */}
              <label 
                className="glass-card" 
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '14px',
                  padding: '16px 20px',
                  cursor: 'pointer',
                  borderColor: paymentMethod === PAYMENT_METHODS.COD ? 'var(--secondary)' : 'var(--glass-border)',
                  background: paymentMethod === PAYMENT_METHODS.COD ? 'rgba(0, 245, 212, 0.03)' : 'transparent',
                  borderRadius: '12px'
                }}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === PAYMENT_METHODS.COD}
                  onChange={() => setPaymentMethod(PAYMENT_METHODS.COD)}
                  style={{ accentColor: 'var(--secondary)', width: '16px', height: '16px' }}
                />
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '14px', fontWeight: '700', color: '#fff' }}>Thanh toán khi nhận hàng (COD)</span>
                  <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Nhận hàng rồi mới trả tiền mặt cho nhân viên giao hàng.</span>
                </div>
              </label>

              {/* VNPAY simulation option */}
              <label 
                className="glass-card" 
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '14px',
                  padding: '16px 20px',
                  cursor: 'pointer',
                  borderColor: paymentMethod === PAYMENT_METHODS.VNPAY ? 'var(--secondary)' : 'var(--glass-border)',
                  background: paymentMethod === PAYMENT_METHODS.VNPAY ? 'rgba(0, 245, 212, 0.03)' : 'transparent',
                  borderRadius: '12px'
                }}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === PAYMENT_METHODS.VNPAY}
                  onChange={() => setPaymentMethod(PAYMENT_METHODS.VNPAY)}
                  style={{ accentColor: 'var(--secondary)', width: '16px', height: '16px' }}
                />
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '14px', fontWeight: '700', color: '#fff' }}>Chuyển khoản VNPAY (Mô phỏng)</span>
                  <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Thanh toán qua ví điện tử hoặc ứng dụng ngân hàng trực tuyến.</span>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Right Side: Order Summary */}
        <div style={{ flex: '1', minWidth: '300px' }}>
          <div className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px', position: 'sticky', top: '100px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '800', borderBottom: '1px solid var(--glass-border)', paddingBottom: '12px', fontFamily: 'var(--font-family-title)' }}>
              ĐƠN HÀNG CỦA BẠN
            </h3>

            {/* List mini items */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', maxHeight: '220px', overflowY: 'auto', paddingRight: '4px' }}>
              {cartItems.map((item) => (
                <div key={item.id} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <img
                    src={item.imageUrl || 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><rect width="40" height="40" fill="%231e293b"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="8" fill="%2364748b">No Image</text></svg>'}
                    alt={item.name}
                    style={{
                      width: '40px',
                      height: '40px',
                      objectFit: 'cover',
                      borderRadius: '4px',
                      border: '1px solid var(--glass-border)'
                    }}
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><rect width="40" height="40" fill="%231e293b"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="8" fill="%2364748b">No Image</text></svg>';
                    }}
                  />
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                    <span style={{ fontSize: '13px', fontWeight: '700', color: '#fff', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                      {item.name}
                    </span>
                    <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                      Số lượng: {item.quantity}
                    </span>
                  </div>
                  <span style={{ fontSize: '13px', fontWeight: '600' }}>
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Calculations summaries */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px', borderTop: '1px solid var(--glass-border)', paddingTop: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Tạm tính:</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Phí vận chuyển:</span>
                <span>{formatCurrency(shippingFee)}</span>
              </div>
              {discount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--success)' }}>
                  <span>Giảm giá ({promoCode}):</span>
                  <span>-{formatCurrency(discount)}</span>
                </div>
              )}

              <hr style={{ border: 'none', borderTop: '1px solid var(--glass-border)', margin: '4px 0' }} />

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: '800', fontSize: '14px' }}>Tổng thanh toán:</span>
                <span style={{
                  fontSize: '18px',
                  fontWeight: '800',
                  color: 'var(--accent)',
                  fontFamily: 'var(--font-family-title)'
                }}>
                  {formatCurrency(total)}
                </span>
              </div>
            </div>

            {/* Security Assurance */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '11px' }}>
              <ShieldCheck size={14} style={{ color: 'var(--success)' }} />
              <span>Giao dịch bảo mật & An toàn tuyệt đối.</span>
            </div>

            {/* Submit Trigger */}
            <button 
              type="submit" 
              className="btn btn-primary" 
              style={{ width: '100%', padding: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '8px' }}
              disabled={loading || cartItems.length === 0}
            >
              {loading ? 'ĐANG XỬ LÝ ĐƠN HÀNG...' : 'XÁC NHẬN ĐẶT HÀNG'}
            </button>

            <Link to="/cart" style={{ textAlign: 'center', fontSize: '13px', color: 'var(--text-secondary)' }} onMouseOver={(e) => e.target.style.color = '#fff'} onMouseOut={(e) => e.target.style.color = 'var(--text-secondary)'}>
              Quay lại giỏ hàng chỉnh sửa
            </Link>
          </div>
        </div>
      </form>

      <style>{`
        @media (max-width: 968px) {
          .checkout-container {
            flex-direction: column !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Checkout;
