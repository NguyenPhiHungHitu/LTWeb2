import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="glass-card" style={{
      marginTop: '64px',
      borderRadius: 'var(--radius-md) var(--radius-md) 0 0',
      borderBottom: 'none',
      borderLeft: 'none',
      borderRight: 'none',
      padding: '48px 0 24px 0'
    }}>
      <div className="container">
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '40px',
          marginBottom: '40px'
        }}>
          {/* Brand Info */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
              <div style={{
                background: 'linear-gradient(135deg, var(--primary), var(--accent))',
                width: '32px',
                height: '32px',
                borderRadius: '6px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: '900',
                fontSize: '14px',
                color: '#fff'
              }}>
                H
              </div>
              <span style={{ fontSize: '18px', fontWeight: '800', fontFamily: 'var(--font-family-title)' }}>
                HUNGMH<span style={{ color: 'var(--secondary)' }}>SHOP</span>
              </span>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '13px', lineHeight: '1.7' }}>
              Cửa hàng chuyên cung cấp mô hình chính hãng chất lượng cao (Scale figures, Gunpla, Nendoroids) từ các thương hiệu hàng đầu Nhật Bản.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 style={{ fontSize: '14px', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '16px', color: '#fff' }}>Liên kết</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px', padding: 0 }}>
              <li>
                <Link to="/" style={{ color: 'var(--text-secondary)' }} onMouseOver={(e) => e.target.style.color = '#fff'} onMouseOut={(e) => e.target.style.color = 'var(--text-secondary)'}>Trang chủ</Link>
              </li>
              <li>
                <Link to="/shop" style={{ color: 'var(--text-secondary)' }} onMouseOver={(e) => e.target.style.color = '#fff'} onMouseOut={(e) => e.target.style.color = 'var(--text-secondary)'}>Cửa hàng</Link>
              </li>
              <li>
                <Link to="/blog" style={{ color: 'var(--text-secondary)' }} onMouseOver={(e) => e.target.style.color = '#fff'} onMouseOut={(e) => e.target.style.color = 'var(--text-secondary)'}>Tin tức</Link>
              </li>
              <li>
                <Link to="/contact" style={{ color: 'var(--text-secondary)' }} onMouseOver={(e) => e.target.style.color = '#fff'} onMouseOut={(e) => e.target.style.color = 'var(--text-secondary)'}>Liên hệ</Link>
              </li>
              <li>
                <Link to="/cart" style={{ color: 'var(--text-secondary)' }} onMouseOver={(e) => e.target.style.color = '#fff'} onMouseOut={(e) => e.target.style.color = 'var(--text-secondary)'}>Giỏ hàng</Link>
              </li>
            </ul>
          </div>

          {/* Specifications/Customer Support */}
          <div>
            <h4 style={{ fontSize: '14px', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '16px', color: '#fff' }}>Hỗ trợ khách hàng</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px', padding: 0 }}>
              <li style={{ color: 'var(--text-secondary)' }}>Hotline: 1900 1234 (8:00 - 22:00)</li>
              <li style={{ color: 'var(--text-secondary)' }}>Email: hungnguyen.290405@gmail.com</li>
              <li style={{ color: 'var(--text-secondary)' }}>Địa chỉ: 14 đường số 8, Tăng Nhơn Phú B, Thủ Đức, TP. Hồ Chí Minh</li>
            </ul>
          </div>

          {/* Promo offer banner text */}
          <div>
            <h4 style={{ fontSize: '14px', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '16px', color: '#fff' }}>Ưu đãi thành viên</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '13px', lineHeight: '1.7', marginBottom: '12px' }}>
              Đăng ký tài khoản ngay hôm nay để nhận mã giảm giá <span style={{ color: 'var(--secondary)', fontWeight: '700' }}>WELCOME10</span> (giảm 10% cho đơn đầu tiên).
            </p>
          </div>
        </div>

        <hr style={{ border: 'none', borderTop: '1px solid var(--glass-border)', marginBottom: '24px' }} />

        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '12px',
          color: 'var(--text-muted)'
        }}>
          <span>&copy; 2026 HungMHShop. All rights reserved. Bản quyền thuộc về NguyenPhiHung</span>
          <span style={{ display: 'flex', gap: '16px' }}>
            <span>Chính sách bảo mật</span>
            <span>Điều khoản sử dụng</span>
          </span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
