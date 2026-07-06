import React from 'react';
import useAuth from '../../hooks/useAuth';
import { User as UserIcon } from 'lucide-react';

const Topbar = () => {
  const { user } = useAuth();

  return (
    <header style={{
      height: 'var(--topbar-height)',
      position: 'fixed',
      top: 0,
      left: 'var(--sidebar-width)',
      right: 0,
      background: 'var(--bg-secondary)',
      borderBottom: '1px solid var(--glass-border)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 var(--spacing-xl)',
      zIndex: 90
    }}>
      {/* Title */}
      <div>
        <h1 style={{
          fontSize: '18px',
          fontWeight: '700',
          color: 'var(--text-primary)'
        }}>Bảng Điều Khiển Hệ Thống</h1>
      </div>

      {/* Admin Profile */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--spacing-md)'
      }}>
        <div style={{
          textAlign: 'right'
        }}>
          <div style={{
            fontSize: '14px',
            fontWeight: '600',
            color: 'var(--text-primary)'
          }}>{user?.username || 'Quản trị viên'}</div>
          <div style={{
            fontSize: '12px',
            color: 'var(--text-muted)'
          }}>{user?.email || 'admin@hungmhshop.com'}</div>
        </div>

        {/* Avatar placeholder */}
        <div style={{
          width: '40px',
          height: '40px',
          borderRadius: 'var(--radius-round)',
          background: 'rgba(255,255,255,0.05)',
          border: '1px solid var(--glass-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--primary)'
        }}>
          <UserIcon size={20} />
        </div>
      </div>
    </header>
  );
};

export default Topbar;
