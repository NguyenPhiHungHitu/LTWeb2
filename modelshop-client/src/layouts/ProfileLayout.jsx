import React, { useContext } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import { User, ClipboardList, LogOut, Mail } from 'lucide-react';

const ProfileLayout = ({ children }) => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Header />
      <main style={{ flex: 1, padding: '32px 0' }} className="container">
        <div style={{ display: 'flex', gap: '32px', flexWrap: 'wrap' }} className="profile-layout-container">
          
          {/* Sidebar Menu */}
          <aside className="glass-card" style={{
            flex: '1',
            minWidth: '240px',
            maxWidth: '280px',
            padding: '24px',
            height: 'fit-content',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px'
          }}>
            {/* User Profile Overview */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', paddingBottom: '16px', borderBottom: '1px solid var(--glass-border)' }}>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                background: 'var(--primary)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: '700',
                fontSize: '18px'
              }}>
                {user?.fullName ? user.fullName[0].toUpperCase() : 'U'}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <span style={{ fontWeight: '700', fontSize: '15px', color: '#fff', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                  {user?.fullName || 'Khách hàng'}
                </span>
                <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Thành viên HungMHShop</span>
              </div>
            </div>

            {/* Menu Links */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <NavLink 
                to="/profile" 
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px 16px',
                  fontSize: '14px',
                  fontWeight: '600',
                  borderRadius: '8px',
                  color: isActive ? 'var(--secondary)' : 'var(--text-secondary)',
                  background: isActive ? 'rgba(0, 245, 212, 0.05)' : 'transparent',
                  border: isActive ? '1px solid rgba(0, 245, 212, 0.15)' : '1px solid transparent'
                })}
              >
                <User size={16} />
                <span>Thông tin cá nhân</span>
              </NavLink>

              <NavLink 
                to="/orders" 
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px 16px',
                  fontSize: '14px',
                  fontWeight: '600',
                  borderRadius: '8px',
                  color: isActive ? 'var(--secondary)' : 'var(--text-secondary)',
                  background: isActive ? 'rgba(0, 245, 212, 0.05)' : 'transparent',
                  border: isActive ? '1px solid rgba(0, 245, 212, 0.15)' : '1px solid transparent'
                })}
              >
                <ClipboardList size={16} />
                <span>Lịch sử mua hàng</span>
              </NavLink>

              <NavLink 
                to="/profile/contacts" 
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px 16px',
                  fontSize: '14px',
                  fontWeight: '600',
                  borderRadius: '8px',
                  color: isActive ? 'var(--secondary)' : 'var(--text-secondary)',
                  background: isActive ? 'rgba(0, 245, 212, 0.05)' : 'transparent',
                  border: isActive ? '1px solid rgba(0, 245, 212, 0.15)' : '1px solid transparent'
                })}
              >
                <Mail size={16} />
                <span>Lịch sử liên hệ</span>
              </NavLink>

              <button 
                onClick={handleLogout}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px 16px',
                  fontSize: '14px',
                  fontWeight: '600',
                  borderRadius: '8px',
                  color: 'var(--danger)',
                  background: 'transparent',
                  border: '1px solid transparent',
                  cursor: 'pointer',
                  width: '100%',
                  textAlign: 'left',
                  transition: 'all 0.2s'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.background = 'rgba(239, 68, 68, 0.05)';
                  e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.15)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.borderColor = 'transparent';
                }}
              >
                <LogOut size={16} />
                <span>Đăng xuất</span>
              </button>
            </div>
          </aside>

          {/* Main Area */}
          <div style={{ flex: '3', minWidth: '300px' }}>
            {children}
          </div>

        </div>
      </main>
      <Footer />

      <style>{`
        @media (max-width: 768px) {
          .profile-layout-container {
            flex-direction: column !important;
          }
          aside {
            max-width: 100% !important;
            width: 100% !important;
          }
        }
      `}</style>
    </div>
  );
};

export default ProfileLayout;
