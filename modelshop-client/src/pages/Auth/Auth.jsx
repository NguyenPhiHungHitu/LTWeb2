import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../../contexts/AuthContext';

const Auth = ({ isLogin: initialIsLogin = true }) => {
  const [isLogin, setIsLogin] = useState(initialIsLogin);
  const { login, register } = useContext(AuthContext);
  const navigate = useNavigate();

  // Sync state if URL prop changes
  useEffect(() => {
    setIsLogin(initialIsLogin);
  }, [initialIsLogin]);

  // Form states
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    confirmPassword: '',
    email: '',
    fullName: ''
  });
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const { username, password, confirmPassword, email, fullName } = formData;

    if (!username || !password) {
      setError('Vui lòng điền tài khoản và mật khẩu!');
      return;
    }

    setSubmitting(true);

    if (isLogin) {
      const res = await login(username, password);
      if (res.success) {
        navigate('/');
      } else {
        setError(res.message);
      }
    } else {
      if (!email || !fullName) {
        setError('Vui lòng điền đầy đủ thông tin bắt buộc!');
        setSubmitting(false);
        return;
      }
      if (password !== confirmPassword) {
        setError('Mật khẩu nhập lại không khớp!');
        setSubmitting(false);
        return;
      }

      const res = await register({ username, password, email, fullName });
      if (res.success) {
        setSuccess('Đăng ký tài khoản thành công! Đang chuyển sang đăng nhập...');
        setTimeout(() => {
          setIsLogin(true);
          setFormData(prev => ({
            ...prev,
            password: '',
            confirmPassword: ''
          }));
          setSuccess('');
        }, 1500);
      } else {
        setError(res.message);
      }
    }

    setSubmitting(false);
  };

  return (
    <div className="glass-card" style={{ padding: '32px' }}>
      {/* Header Tabs */}
      <div style={{ display: 'flex', borderBottom: '1px solid var(--glass-border)', marginBottom: '24px' }}>
        <button
          onClick={() => {
            setIsLogin(true);
            setError('');
          }}
          style={{
            flex: 1,
            background: 'none',
            border: 'none',
            paddingBottom: '12px',
            fontSize: '16px',
            fontWeight: '700',
            fontFamily: 'var(--font-family-title)',
            color: isLogin ? 'var(--secondary)' : 'var(--text-secondary)',
            borderBottom: isLogin ? '2px solid var(--secondary)' : '2px solid transparent',
            cursor: 'pointer'
          }}
        >
          Đăng nhập
        </button>
        <button
          onClick={() => {
            setIsLogin(false);
            setError('');
          }}
          style={{
            flex: 1,
            background: 'none',
            border: 'none',
            paddingBottom: '12px',
            fontSize: '16px',
            fontWeight: '700',
            fontFamily: 'var(--font-family-title)',
            color: !isLogin ? 'var(--secondary)' : 'var(--text-secondary)',
            borderBottom: !isLogin ? '2px solid var(--secondary)' : '2px solid transparent',
            cursor: 'pointer'
          }}
        >
          Đăng ký
        </button>
      </div>

      <h3 style={{ fontSize: '20px', fontWeight: '800', marginBottom: '8px', fontFamily: 'var(--font-family-title)' }}>
        {isLogin ? 'Chào mừng quay trở lại!' : 'Tạo tài khoản mới'}
      </h3>
      <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '24px' }}>
        {isLogin ? 'Đăng nhập để đặt mua mô hình và theo dõi đơn hàng của bạn.' : 'Đăng ký nhanh chóng để nhận nhiều ưu đãi thành viên.'}
      </p>

      {error && (
        <div style={{
          padding: '12px',
          background: 'rgba(239, 68, 68, 0.1)',
          border: '1px solid rgba(239, 68, 68, 0.2)',
          borderRadius: '6px',
          color: 'var(--danger)',
          fontSize: '13px',
          marginBottom: '16px'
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
          marginBottom: '16px'
        }}>{success}</div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        
        {/* Username */}
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Tên tài khoản *</label>
          <input
            type="text"
            name="username"
            className="form-input"
            value={formData.username}
            onChange={handleInputChange}
            placeholder="Nhập tên đăng nhập"
            required
          />
        </div>

        {/* Full Name (Register Only) */}
        {!isLogin && (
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
        )}

        {/* Email (Register Only) */}
        {!isLogin && (
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Email *</label>
            <input
              type="email"
              name="email"
              className="form-input"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="Nhập địa chỉ email"
              required
            />
          </div>
        )}

        {/* Password */}
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Mật khẩu *</label>
          <input
            type="password"
            name="password"
            className="form-input"
            value={formData.password}
            onChange={handleInputChange}
            placeholder="Nhập mật khẩu"
            required
          />
        </div>

        {/* Confirm Password (Register Only) */}
        {!isLogin && (
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Nhập lại mật khẩu *</label>
            <input
              type="password"
              name="confirmPassword"
              className="form-input"
              value={formData.confirmPassword}
              onChange={handleInputChange}
              placeholder="Xác nhận lại mật khẩu"
              required
            />
          </div>
        )}

        <button 
          type="submit" 
          className="btn btn-primary" 
          style={{ width: '100%', marginTop: '8px', height: '45px' }}
          disabled={submitting}
        >
          {submitting ? 'Vui lòng chờ...' : isLogin ? 'Đăng nhập ngay' : 'Đăng ký tài khoản'}
        </button>
      </form>

      <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '13px', color: 'var(--text-secondary)' }}>
        <Link to="/" style={{ color: 'var(--secondary)' }} onMouseOver={(e) => e.target.style.textDecoration = 'underline'} onMouseOut={(e) => e.target.style.textDecoration = 'none'}>
          Quay lại Trang chủ
        </Link>
      </div>
    </div>
  );
};

export default Auth;
