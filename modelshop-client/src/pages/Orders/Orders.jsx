import React, { useEffect, useState } from 'react';
import orderService from '../../services/orderService';
import productService from '../../services/productService';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { ORDER_STATUS } from '../../configs/constants';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Modal from '../../components/common/Modal';
import Breadcrumb from '../../components/layout/Breadcrumb';
import { Eye, ShieldAlert } from 'lucide-react';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Modal detail state
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  // Rated products state
  const [ratedProducts, setRatedProducts] = useState(() => {
    const saved = localStorage.getItem('rated_products');
    return saved ? JSON.parse(saved) : {};
  });

  // Hover state for rating stars
  const [hoveredStars, setHoveredStars] = useState({});

  const handleRate = async (productId, stars) => {
    try {
      await productService.rateProduct(productId, stars);
      const updated = { ...ratedProducts, [productId]: stars };
      setRatedProducts(updated);
      localStorage.setItem('rated_products', JSON.stringify(updated));
      alert(`Cảm ơn bạn đã đánh giá ${stars}★ cho mô hình này!`);
    } catch (err) {
      console.error('Failed to submit rating', err);
      alert('Gửi đánh giá thất bại. Vui lòng thử lại!');
    }
  };

  const loadOrders = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await orderService.getUserOrders();
      if (res.data?.success) {
        // Sort orders by date descending
        const list = res.data.data || [];
        list.sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate));
        setOrders(list);
      } else {
        setError(res.data?.message || 'Không thể lấy danh sách đơn hàng.');
      }
    } catch (err) {
      console.error('Failed to load user orders', err);
      setError('Đã xảy ra lỗi khi kết nối với hệ thống.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleOpenDetail = (order) => {
    setSelectedOrder(order);
    setDetailModalOpen(true);
  };

  return (
    <div>
      <Breadcrumb items={[{ label: 'Lịch sử mua hàng', path: '/orders' }]} />

      <div className="glass-card" style={{ padding: '32px', minHeight: '50vh' }}>
        <h2 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '8px', fontFamily: 'var(--font-family-title)' }}>
          Lịch Sử Mua Hàng
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '32px' }}>
          Xem và theo dõi tất cả các đơn hàng bạn đã đặt mua tại HungMHShop.
        </p>

        {loading ? (
          <LoadingSpinner />
        ) : error ? (
          <div style={{
            padding: '16px',
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
            borderRadius: '8px',
            color: 'var(--danger)',
            fontSize: '14px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <ShieldAlert size={20} />
            <span>{error}</span>
          </div>
        ) : orders.length === 0 ? (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '48px 0',
            textAlign: 'center',
            color: 'var(--text-muted)'
          }}>
            <p style={{ fontSize: '15px', marginBottom: '16px' }}>Bạn chưa đặt bất kỳ đơn hàng nào.</p>
            <a href="/shop" className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '13px' }}>Ghé Cửa Hàng Ngay</a>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {orders.map((order) => {
              const statusCfg = ORDER_STATUS[order.status] || { label: order.status, color: 'var(--text-secondary)' };
              return (
                <div 
                  key={order.id} 
                  className="glass-card" 
                  style={{
                    padding: '20px 24px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '16px',
                    border: '1px solid rgba(255, 255, 255, 0.04)'
                  }}
                >
                  {/* Header info */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                    <div>
                      <span style={{ fontWeight: '800', color: 'var(--secondary)', fontSize: '15px', fontFamily: 'var(--font-family-title)' }}>
                        ĐƠN HÀNG #{order.id}
                      </span>
                      <span style={{ color: 'var(--text-muted)', fontSize: '12px', marginLeft: '12px' }}>
                        Ngày đặt: {formatDate(order.orderDate)}
                      </span>
                    </div>

                    <span 
                      className="badge" 
                      style={{
                        background: 'rgba(255, 255, 255, 0.02)',
                        border: `1px solid ${statusCfg.color}`,
                        color: statusCfg.color
                      }}
                    >
                      {statusCfg.label}
                    </span>
                  </div>

                  <hr style={{ border: 'none', borderTop: '1px solid var(--glass-border)' }} />

                  {/* Body items & total */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                        Người nhận: <strong style={{ color: '#fff' }}>{order.fullName}</strong>
                      </span>
                      <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                        Sản phẩm: <strong style={{ color: '#fff' }}>{order.orderDetails.length} loại mô hình</strong>
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Tổng thanh toán</div>
                        <div style={{ fontSize: '16px', fontWeight: '800', color: 'var(--accent)', fontFamily: 'var(--font-family-title)' }}>
                          {formatCurrency(order.totalPrice)}
                        </div>
                      </div>

                      <button 
                        onClick={() => handleOpenDetail(order)}
                        className="btn btn-secondary" 
                        style={{ padding: '8px 16px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}
                      >
                        <Eye size={14} />
                        Chi tiết
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Details Modal */}
      <Modal 
        isOpen={detailModalOpen} 
        onClose={() => setDetailModalOpen(false)} 
        title={selectedOrder ? `CHI TIẾT ĐƠN HÀNG #${selectedOrder.id}` : ''}
        maxWidth="600px"
      >
        {selectedOrder && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Delivery metadata info */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }} className="modal-grid">
              <div>
                <label className="form-label" style={{ fontSize: '11px' }}>Người nhận hàng</label>
                <p style={{ fontSize: '13px', color: '#fff', fontWeight: '600' }}>{selectedOrder.fullName}</p>
              </div>
              <div>
                <label className="form-label" style={{ fontSize: '11px' }}>Số điện thoại</label>
                <p style={{ fontSize: '13px', color: '#fff', fontWeight: '600' }}>{selectedOrder.phone}</p>
              </div>
            </div>

            <div>
              <label className="form-label" style={{ fontSize: '11px' }}>Địa chỉ nhận hàng</label>
              <p style={{ fontSize: '13px', color: '#fff', fontWeight: '600', lineHeight: '1.5' }}>{selectedOrder.address}</p>
            </div>

            {selectedOrder.note && (
              <div>
                <label className="form-label" style={{ fontSize: '11px' }}>Ghi chú đơn hàng</label>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', fontStyle: 'italic' }}>{selectedOrder.note}</p>
              </div>
            )}

            {/* Items Table */}
            <div>
              <label className="form-label" style={{ fontSize: '11px' }}>Danh sách mô hình đã mua</label>
              <div className="table-container" style={{ maxHeight: '200px', overflowY: 'auto' }}>
                <table className="shop-table">
                  <thead>
                    <tr>
                      <th>Ảnh</th>
                      <th>Mô hình</th>
                      <th>Đơn giá</th>
                      <th style={{ textAlign: 'center' }}>SL</th>
                      {selectedOrder.status === 'DELIVERED' && <th style={{ textAlign: 'center' }}>Đánh giá</th>}
                      <th style={{ textAlign: 'right' }}>Thành tiền</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedOrder.orderDetails.map((detail) => {
                      const isRated = ratedProducts[detail.productId];
                      const currentHover = hoveredStars[detail.productId] || 0;
                      return (
                        <tr key={detail.id}>
                          <td>
                            <img 
                              src={detail.productImageUrl || 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><rect width="40" height="40" fill="%231e293b"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="8" fill="%2364748b">No Image</text></svg>'} 
                              alt={detail.productName}
                              style={{
                                width: '36px',
                                height: '36px',
                                objectFit: 'cover',
                                borderRadius: '4px',
                                border: '1px solid var(--glass-border)'
                              }}
                              onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><rect width="40" height="40" fill="%231e293b"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="8" fill="%2364748b">No Image</text></svg>';
                              }}
                            />
                          </td>
                          <td style={{ fontWeight: '600', maxWidth: '140px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {detail.productName}
                          </td>
                          <td>{formatCurrency(detail.price)}</td>
                          <td style={{ textAlign: 'center' }}>{detail.quantity}</td>
                          
                          {selectedOrder.status === 'DELIVERED' && (
                            <td style={{ textAlign: 'center' }}>
                              <div 
                                style={{ display: 'flex', gap: '3px', justifyContent: 'center' }}
                                onMouseLeave={() => setHoveredStars(prev => ({ ...prev, [detail.productId]: 0 }))}
                              >
                                {[1, 2, 3, 4, 5].map((star) => {
                                  const isActive = currentHover > 0 ? star <= currentHover : (isRated ? star <= isRated : false);
                                  return (
                                    <span
                                      key={star}
                                      onClick={() => {
                                        if (!isRated) {
                                          handleRate(detail.productId, star);
                                        }
                                      }}
                                      onMouseEnter={() => {
                                        if (!isRated) {
                                          setHoveredStars(prev => ({ ...prev, [detail.productId]: star }));
                                        }
                                      }}
                                      style={{
                                        cursor: isRated ? 'default' : 'pointer',
                                        fontSize: '18px',
                                        color: isActive ? '#ffb800' : 'rgba(255, 255, 255, 0.15)',
                                        transition: 'color 0.15s, transform 0.1s',
                                        transform: (!isRated && currentHover === star) ? 'scale(1.2)' : 'none',
                                        display: 'inline-block'
                                      }}
                                      title={isRated ? `Bạn đã đánh giá ${isRated} sao` : `Đánh giá ${star} sao`}
                                    >
                                      ★
                                    </span>
                                  );
                                })}
                              </div>
                              {isRated && (
                                <div style={{ fontSize: '10px', color: 'var(--text-secondary)', marginTop: '2px', fontWeight: '500' }}>
                                  Đã đánh giá ({isRated}★)
                                </div>
                              )}
                            </td>
                          )}

                          <td style={{ textAlign: 'right', color: 'var(--secondary)', fontWeight: '600' }}>
                            {formatCurrency(detail.price * detail.quantity)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Modal summary footer */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px', borderTop: '1px solid var(--glass-border)', paddingTop: '16px' }}>
              <div>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Phương thức thanh toán</span>
                <p style={{ fontSize: '13px', fontWeight: '700', color: 'var(--secondary)' }}>Thanh toán khi nhận hàng (COD)</p>
              </div>
              
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Tổng giá trị thanh toán</span>
                <p style={{ fontSize: '18px', fontWeight: '800', color: 'var(--accent)', fontFamily: 'var(--font-family-title)' }}>
                  {formatCurrency(selectedOrder.totalPrice)}
                </p>
              </div>
            </div>

            <button 
              onClick={() => setDetailModalOpen(false)}
              className="btn btn-secondary" 
              style={{ width: '100%', marginTop: '12px' }}
            >
              Đóng cửa sổ
            </button>
          </div>
        )}
      </Modal>

      <style>{`
        @media (max-width: 480px) {
          .modal-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Orders;
