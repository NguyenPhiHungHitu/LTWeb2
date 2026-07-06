import React, { useState, useEffect } from 'react';
import { Plus, Tag, Trash2 } from 'lucide-react';
import { formatDate } from '../../utils/formatters';
import voucherService from '../../services/voucherService';

const Promos = () => {
  const [promos, setPromos] = useState([]);
  const [loading, setLoading] = useState(true);

  const [code, setCode] = useState('');
  const [discount, setDiscount] = useState('');
  const [minOrder, setMinOrder] = useState('');
  const [expDate, setExpDate] = useState('');

  const loadPromos = async () => {
    setLoading(true);
    try {
      const res = await voucherService.getAllVouchers();
      setPromos(res.data?.data || []);
    } catch (err) {
      console.error('Failed to load vouchers', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPromos();
  }, []);

  const handleAddPromo = async (e) => {
    e.preventDefault();
    if (!code || !discount || !minOrder || !expDate) {
      alert('Vui lòng điền đủ thông tin!');
      return;
    }
    try {
      const newPromo = {
        code: code.toUpperCase().trim(),
        discountAmount: Number(discount),
        minOrderAmount: Number(minOrder),
        expiryDate: expDate + 'T23:59:59',
        active: new Date(expDate + 'T23:59:59') > new Date()
      };
      await voucherService.createVoucher(newPromo);
      alert('Đã tạo voucher thành công!');
      setCode('');
      setDiscount('');
      setMinOrder('');
      setExpDate('');
      loadPromos();
    } catch (err) {
      console.error('Failed to create voucher', err);
      alert('Tạo voucher thất bại. Vui lòng kiểm tra lại!');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa voucher này?')) return;
    try {
      await voucherService.deleteVoucher(id);
      alert('Đã xóa voucher thành công!');
      loadPromos();
    } catch (err) {
      console.error('Failed to delete voucher', err);
      alert('Xóa voucher thất bại!');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xl)' }}>
      <div>
        <h2 style={{ fontSize: '24px', fontWeight: '800' }}>Quản Lý Khuyến Mãi</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Tạo mã giảm giá, voucher khuyến mãi áp dụng khi thanh toán đặt hàng mô hình</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 'var(--spacing-lg)' }}>
        {/* Add Form */}
        <div className="glass-panel" style={{ padding: '24px', height: 'fit-content' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Tag size={18} style={{ color: 'var(--primary)' }} />
            <span>Tạo Voucher Mới</span>
          </h3>

          <form onSubmit={handleAddPromo} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="form-group">
              <label className="form-label">Mã Code *</label>
              <input
                type="text"
                className="form-input"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Ví dụ: HELLO2026"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Mức giảm (VNĐ) *</label>
              <input
                type="number"
                className="form-input"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                placeholder="Ví dụ: 50000"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Đơn tối thiểu (VNĐ) *</label>
              <input
                type="number"
                className="form-input"
                value={minOrder}
                onChange={(e) => setMinOrder(e.target.value)}
                placeholder="Ví dụ: 300000"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Ngày hết hạn *</label>
              <input
                type="date"
                className="form-input"
                value={expDate}
                onChange={(e) => setExpDate(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '6px' }}>
              <Plus size={16} />
              <span>Tạo Voucher</span>
            </button>
          </form>
        </div>

        {/* Voucher List */}
        <div className="table-container glass-panel">
          {loading ? (
            <div style={{ textAlign: 'center', padding: '48px', color: 'var(--text-secondary)' }}>Đang tải danh sách voucher...</div>
          ) : promos.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px', color: 'var(--text-secondary)' }}>Không có voucher nào hoạt động.</div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Voucher Code</th>
                  <th>Mức giảm</th>
                  <th>Đơn tối thiểu</th>
                  <th>Ngày hết hạn</th>
                  <th>Trạng thái</th>
                  <th style={{ textAlign: 'center' }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {promos.map(promo => {
                  const isExpired = new Date(promo.expiryDate) < new Date();
                  const isActive = promo.active && !isExpired;
                  return (
                    <tr key={promo.id}>
                      <td style={{ fontWeight: '700', color: 'var(--primary)' }}>{promo.code}</td>
                      <td style={{ fontWeight: '600' }}>-{promo.discountAmount.toLocaleString('vi-VN')} ₫</td>
                      <td>{promo.minOrderAmount.toLocaleString('vi-VN')} ₫</td>
                      <td style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{formatDate(promo.expiryDate)}</td>
                      <td>
                        <span style={{
                          fontSize: '11px',
                          color: isActive ? 'var(--success)' : 'var(--text-muted)'
                        }}>{isActive ? 'Có hiệu lực' : isExpired ? 'Hết hạn' : 'Ngưng kích hoạt'}</span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', justifyContent: 'center' }}>
                          <button className="btn btn-danger" style={{ padding: '6px 12px' }} onClick={() => handleDelete(promo.id)}>
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default Promos;
