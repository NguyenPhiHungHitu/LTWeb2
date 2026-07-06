import React from 'react';

const AuthLayout = ({ children }) => {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px 16px',
      position: 'relative'
    }}>
      {/* Small floating logo back link */}
      <div style={{
        position: 'absolute',
        top: '24px',
        left: '24px'
      }}>
        <a href="/" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          fontWeight: '800',
          fontFamily: 'var(--font-family-title)',
          fontSize: '18px'
        }}>
          <div style={{
            background: 'linear-gradient(135deg, var(--primary), var(--accent))',
            width: '32px',
            height: '32px',
            borderRadius: '6px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '14px',
            color: '#fff'
          }}>
            H
          </div>
          <span>HUNGMH<span style={{ color: 'var(--secondary)' }}>SHOP</span></span>
        </a>
      </div>

      <div style={{ width: '100%', maxWidth: '420px' }}>
        {children}
      </div>
    </div>
  );
};

export default AuthLayout;
