import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';

const NotFound = () => {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '60vh',
      textAlign: 'center',
      gap: '20px'
    }}>
      <div style={{
        background: 'rgba(239, 68, 68, 0.1)',
        border: '1px solid rgba(239, 68, 68, 0.2)',
        padding: '24px',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'var(--danger)',
        boxShadow: '0 0 25px rgba(239,68,68,0.2)'
      }}>
        <ShieldAlert size={64} />
      </div>
      
      <h2 style={{ fontSize: '36px', fontWeight: '800', fontFamily: 'var(--font-family-title)' }}>
        404 - KHÔNG TÌM THẤY TRANG
      </h2>
      
      <p style={{ color: 'var(--text-secondary)', maxWidth: '460px', fontSize: '14px', lineHeight: '1.7' }}>
        Đường dẫn bạn truy cập không tồn tại hoặc đã bị gỡ bỏ khỏi hệ thống cửa hàng. Vui lòng quay lại Trang chủ hoặc Cửa hàng.
      </p>

      <div style={{ display: 'flex', gap: '16px', marginTop: '12px' }}>
        <Link to="/" className="btn btn-primary">
          Về Trang Chủ
        </Link>
        <Link to="/shop" className="btn btn-secondary">
          Ghé Cửa Hàng
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
