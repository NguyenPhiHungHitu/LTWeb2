import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

const Breadcrumb = ({ items = [] }) => {
  return (
    <nav style={{
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      fontSize: '13px',
      color: 'var(--text-secondary)',
      marginBottom: '24px',
      flexWrap: 'wrap'
    }}>
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-muted)' }} onMouseOver={(e) => e.currentTarget.style.color = '#fff'} onMouseOut={(e) => e.currentTarget.style.color = 'var(--text-muted)'}>
        <Home size={14} />
        <span>Trang chủ</span>
      </Link>
      
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <React.Fragment key={index}>
            <ChevronRight size={12} style={{ color: 'var(--text-muted)' }} />
            {isLast ? (
              <span style={{ color: 'var(--text-primary)', fontWeight: '600' }}>{item.label}</span>
            ) : (
              <Link 
                to={item.path} 
                style={{ color: 'var(--text-muted)' }}
                onMouseOver={(e) => e.currentTarget.style.color = '#fff'}
                onMouseOut={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
              >
                {item.label}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};

export default Breadcrumb;
