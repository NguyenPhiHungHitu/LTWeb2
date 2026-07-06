import React, { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../../contexts/AuthContext';
import Breadcrumb from '../../components/layout/Breadcrumb';

const Profile = () => {
  const { user, updateProfile } = useContext(AuthContext);

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    address: ''
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Sync user details on load
  useEffect(() => {
    if (user) {
      setFormData({
        fullName: user.fullName || '',
        phone: user.phone || '',
        address: user.address || ''
      });
    }
  }, [user]);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (!formData.fullName.trim()) {
      setError('Họ và tên không được để trống!');
      setLoading(false);
      return;
    }

    const res = await updateProfile(formData);
    if (res.success) {
      setSuccess('Cập nhật hồ sơ thành công!');
    } else {
      setError(res.message);
    }
    setLoading(false);
  };

  return (
    <div>
      <Breadcrumb items={[{ label: 'Tài khoản cá nhân', path: '/profile' }]} />

      <div className="glass-card" style={{ padding: '32px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '8px', fontFamily: 'var(--font-family-title)' }}>
          Hồ Sơ Cá Nhân
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '32px' }}>
          Quản lý và cập nhật thông tin nhận hàng của bạn để thanh toán nhanh chóng hơn.
        </p>

        {error && (
          <div style={{
            padding: '12px',
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
            borderRadius: '6px',
            color: 'var(--danger)',
            fontSize: '13px',
            marginBottom: '24px'
          }}>{error}</div>
        )}

        {success && (
          <div style={{
            padding: '12px',
            background: 'rgba(16, 185, 129, 0.1)',
            border: '1px solid rgba(16, 185, 129, 0.2)',
            borderRadius: '6px',
            color: 'var(--success)',
            fontSize: '13px',
            marginBottom: '24px'
          }}>{success}</div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '600px' }}>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }} className="profile-grid">
            {/* Username - Disabled */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Tài khoản</label>
              <input
                type="text"
                className="form-input"
                value={user?.username || ''}
                disabled
                style={{ opacity: 0.5, cursor: 'not-allowed' }}
              />
            </div>

            {/* Email - Disabled */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Email</label>
              <input
                type="text"
                className="form-input"
                value={user?.email || ''}
                disabled
                style={{ opacity: 0.5, cursor: 'not-allowed' }}
              />
            </div>
          </div>

          {/* Full Name */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Họ và tên *</label>
            <input
              type="text"
              name="fullName"
              className="form-input"
              value={formData.fullName}
              onChange={handleInputChange}
              placeholder="Nhập họ và tên đầy đủ"
              required
            />
          </div>

          {/* Phone */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Số điện thoại</label>
            <input
              type="text"
              name="phone"
              className="form-input"
              value={formData.phone}
              onChange={handleInputChange}
              placeholder="Nhập số điện thoại nhận hàng"
            />
          </div>

          {/* Address */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Địa chỉ giao hàng mặc định</label>
            <textarea
              name="address"
              className="form-input"
              value={formData.address}
              onChange={handleInputChange}
              placeholder="Nhập số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành phố"
              style={{ minHeight: '80px', resize: 'vertical' }}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: 'fit-content', padding: '12px 32px', marginTop: '12px' }}
            disabled={loading}
          >
            {loading ? 'Đang lưu thay đổi...' : 'Lưu Thay Đổi'}
          </button>
        </form>
      </div>

      <style>{`
        @media (max-width: 480px) {
          .profile-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Profile;
