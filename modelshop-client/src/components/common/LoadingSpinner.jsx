import React from 'react';

const LoadingSpinner = ({ size = 'medium', fullPage = false }) => {
  const sizeClass = size === 'large' ? 'spinner-large' : size === 'small' ? '' : '';
  const spinnerStyle = size === 'small' ? { width: '16px', height: '16px', borderWidth: '2px' } : {};

  if (fullPage) {
    return (
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'var(--bg-primary)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '16px',
        zIndex: 9999
      }}>
        <div className="spinner spinner-large" />
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', letterSpacing: '1px', fontFamily: 'var(--font-family-title)' }}>
          ĐANG TẢI DỮ LIỆU...
        </p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '24px 0' }}>
      <div className={`spinner ${sizeClass}`} style={spinnerStyle} />
    </div>
  );
};

export default LoadingSpinner;
