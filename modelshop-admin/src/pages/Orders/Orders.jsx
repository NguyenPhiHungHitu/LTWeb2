import React, { useState, useEffect } from 'react';
import orderService from '../../services/orderService';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { ORDER_STATUSES, ORDER_STATUS_LABELS } from '../../configs/constants';
import { Eye, Clock, X } from 'lucide-react';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Detail Modal state
  const [showModal, setShowModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await orderService.getAllOrders();
      setOrders(res.data?.data || []);
    } catch (err) {
      console.error('Failed to load orders', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleOpenDetails = async (orderId) => {
    try {
      const res = await orderService.getOrderById(orderId);
      setSelectedOrder(res.data?.data);
      setShowModal(true);
    } catch (err) {
      alert('Không thể tải chi tiết đơn hàng!');
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await orderService.updateOrderStatus(orderId, newStatus);
      // Reload orders lists
      loadOrders();
      // If details modal is open, refresh its status too
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder(prev => ({ ...prev, status: newStatus }));
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể cập nhật trạng thái đơn hàng!');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case ORDER_STATUSES.DELIVERED: return 'var(--success)';
      case ORDER_STATUSES.CANCELLED: return 'var(--danger)';
      case ORDER_STATUSES.SHIPPED: return 'var(--secondary)';
      case ORDER_STATUSES.CONFIRMED: return 'var(--primary)';
      default: return 'var(--warning)';
    }
  };

  const getStatusGlow = (status) => {
    switch (status) {
      case ORDER_STATUSES.DELIVERED: return 'var(--success-glow)';
      case ORDER_STATUSES.CANCELLED: return 'var(--danger-glow)';
      case ORDER_STATUSES.SHIPPED: return 'var(--secondary-glow)';
      case ORDER_STATUSES.CONFIRMED: return 'var(--primary-glow)';
      default: return 'var(--warning-glow)';
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xl)' }}>
      {/* Header title */}
      <div>
        <h2 style={{ fontSize: '24px', fontWeight: '800' }}>Quản Lý Đơn Hàng</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Duyệt đơn đặt hàng, giao hàng và theo dõi trạng thái thanh toán mua mô hình</p>
      </div>

      {/* Orders Table */}
      {loading ? (
        <div style={{ color: 'var(--text-secondary)' }}>Đang tải danh sách đơn hàng...</div>
      ) : (
        <div className="table-container glass-panel">
          <table className="admin-table">
            <thead>
              <tr>
                <th style={{ width: '80px' }}>Mã Đơn</th>
                <th>Khách hàng</th>
                <th>Điện thoại</th>
                <th>Địa chỉ giao hàng</th>
                <th>Ngày đặt</th>
                <th>Tổng thanh toán</th>
                <th>Trạng thái</th>
                <th style={{ textAlign: 'center' }}>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Chưa có giao dịch mua hàng nào</td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id}>
                    <td style={{ color: 'var(--text-muted)', fontWeight: '600' }}>#{order.id}</td>
                    <td style={{ fontWeight: '600' }}>{order.fullName}</td>
                    <td>{order.phone}</td>
                    <td style={{ maxWidth: '240px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{order.address}</td>
                    <td style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{formatDate(order.orderDate)}</td>
                    <td style={{ fontWeight: '700', color: 'var(--secondary)' }}>{formatCurrency(order.totalPrice)}</td>
                    <td>
                      <span style={{
                        fontSize: '11px',
                        fontWeight: '600',
                        padding: '4px 8px',
                        borderRadius: '6px',
                        background: getStatusGlow(order.status),
                        color: getStatusColor(order.status)
                      }}>
                        {ORDER_STATUS_LABELS[order.status] || order.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', alignItems: 'center' }}>
                        <button 
                          className="btn btn-secondary" 
                          style={{ padding: '6px 12px' }} 
                          onClick={() => handleOpenDetails(order.id)}
                        >
                          <Eye size={14} />
                        </button>
                        
                        {/* Status transition shortcut dropdown */}
                        <select
                          className="form-input"
                          style={{ padding: '4px 8px', width: '130px', fontSize: '12px' }}
                          value={order.status}
                          onChange={(e) => handleStatusChange(order.id, e.target.value)}
                        >
                          {Object.keys(ORDER_STATUSES).map(statusKey => (
                            <option key={statusKey} value={statusKey}>
                              {ORDER_STATUS_LABELS[statusKey]}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Details Modal */}
      {showModal && selectedOrder && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel" style={{ width: '90%', maxWidth: '700px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '800' }}>
                Chi Tiết Đơn Hàng #{selectedOrder.id}
              </h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            {/* Customer Details Summary */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '14px',
              padding: '14px',
              background: 'rgba(255,255,255,0.02)',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--glass-border)',
              marginBottom: '20px',
              fontSize: '13px'
            }}>
              <div>
                <div><strong>Khách hàng:</strong> {selectedOrder.fullName}</div>
                <div style={{ marginTop: '4px' }}><strong>Điện thoại:</strong> {selectedOrder.phone}</div>
                <div style={{ marginTop: '4px' }}><strong>Địa chỉ:</strong> {selectedOrder.address}</div>
              </div>
              <div>
                <div><strong>Ngày đặt:</strong> {formatDate(selectedOrder.orderDate)}</div>
                <div style={{ marginTop: '4px' }}>
                  <strong>Trạng thái: </strong>
                  <span style={{ color: getStatusColor(selectedOrder.status), fontWeight: '600' }}>
                    {ORDER_STATUS_LABELS[selectedOrder.status] || selectedOrder.status}
                  </span>
                </div>
                {selectedOrder.note && <div style={{ marginTop: '4px' }}><strong>Ghi chú:</strong> {selectedOrder.note}</div>}
              </div>
            </div>

            {/* Order Items Table */}
            <h4 style={{ fontSize: '14px', fontWeight: '700', marginBottom: '8px' }}>Sản phẩm đã đặt</h4>
            <div className="table-container" style={{ maxHeight: '240px', overflowY: 'auto', marginBottom: '20px' }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Ảnh</th>
                    <th>Tên mô hình</th>
                    <th>Đơn giá</th>
                    <th style={{ textAlign: 'center' }}>Số lượng</th>
                    <th style={{ textAlign: 'right' }}>Thành tiền</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedOrder.orderDetails.map((detail) => (
                    <tr key={detail.id}>
                      <td>
                        <img 
                          src={detail.productImageUrl || 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><rect width="40" height="40" fill="%231e293b"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="8" fill="%2364748b">No Image</text></svg>'} 
                          alt={detail.productName}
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
                      </td>
                      <td style={{ fontWeight: '600' }}>{detail.productName}</td>
                      <td>{formatCurrency(detail.price)}</td>
                      <td style={{ textAlign: 'center' }}>{detail.quantity}</td>
                      <td style={{ textAlign: 'right', fontWeight: '700', color: 'var(--secondary)' }}>
                        {formatCurrency(detail.price * detail.quantity)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Total Footer */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <label className="form-label" style={{ marginBottom: 0 }}>Cập nhật trạng thái duyệt đơn</label>
                <select
                  className="form-input"
                  style={{ width: '180px', marginTop: '6px' }}
                  value={selectedOrder.status}
                  onChange={(e) => handleStatusChange(selectedOrder.id, e.target.value)}
                >
                  {Object.keys(ORDER_STATUSES).map(statusKey => (
                    <option key={statusKey} value={statusKey}>
                      {ORDER_STATUS_LABELS[statusKey]}
                    </option>
                  ))}
                </select>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Tổng giá trị hóa đơn:</span>
                <h3 style={{ fontSize: '24px', fontWeight: '800', color: 'var(--accent)', marginTop: '4px' }}>
                  {formatCurrency(selectedOrder.totalPrice)}
                </h3>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;
