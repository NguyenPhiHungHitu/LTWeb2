import React from 'react';
import { Link } from 'react-router-dom';
import useCart from '../../hooks/useCart';
import { formatCurrency } from '../../utils/formatters';
import { Plus, Minus, Trash2 } from 'lucide-react';

const CartItem = ({ item }) => {
  const { updateQuantity, removeFromCart } = useCart();

  const handleQtyChange = (val) => {
    updateQuantity(item.id, item.quantity + val);
  };

  return (
    <div 
      className="glass-card" 
      style={{
        display: 'flex',
        alignItems: 'center',
        padding: '16px 20px',
        gap: '20px',
        flexWrap: 'wrap'
      }}
    >
      {/* Product Image */}
      <img
        src={item.imageUrl || 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 60 60"><rect width="60" height="60" fill="%231e293b"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="10" fill="%2364748b">No Image</text></svg>'}
        alt={item.name}
        style={{
          width: '70px',
          height: '70px',
          objectFit: 'cover',
          borderRadius: 'var(--radius-sm)',
          border: '1px solid var(--glass-border)'
        }}
        onError={(e) => {
          e.target.onerror = null;
          e.target.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 60 60"><rect width="60" height="60" fill="%231e293b"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="10" fill="%2364748b">No Image</text></svg>';
        }}
      />

      {/* Info details */}
      <div style={{ flex: '1', minWidth: '200px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <Link to={`/product/${item.id}`} style={{ fontWeight: '700', fontSize: '15px', color: 'var(--text-primary)' }} onMouseOver={(e) => e.target.style.color = 'var(--secondary)'} onMouseOut={(e) => e.target.style.color = 'var(--text-primary)'}>
          {item.name}
        </Link>
        <div style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'flex', gap: '12px' }}>
          <span>Hãng: <strong style={{ color: 'var(--secondary)' }}>{item.brandName}</strong></span>
          {item.scale && <span>Tỷ lệ: <strong>{item.scale}</strong></span>}
        </div>
      </div>

      {/* Pricing per unit */}
      <div style={{ minWidth: '100px', fontWeight: '600', fontSize: '14px', color: 'var(--text-primary)' }}>
        {formatCurrency(item.price)}
      </div>

      {/* Quantity Adjuster */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', background: 'rgba(255,255,255,0.03)', borderRadius: '6px', border: '1px solid var(--glass-border)', padding: '2px' }}>
        <button 
          onClick={() => handleQtyChange(-1)} 
          disabled={item.quantity <= 1}
          style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', display: 'flex', padding: '6px', opacity: item.quantity <= 1 ? 0.3 : 1 }}
        >
          <Minus size={14} />
        </button>
        <span style={{ minWidth: '32px', textAlign: 'center', fontSize: '14px', fontWeight: '600' }}>
          {item.quantity}
        </span>
        <button 
          onClick={() => handleQtyChange(1)} 
          disabled={item.stock !== undefined && item.quantity >= item.stock}
          style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', display: 'flex', padding: '6px', opacity: (item.stock !== undefined && item.quantity >= item.stock) ? 0.3 : 1 }}
        >
          <Plus size={14} />
        </button>
      </div>

      {/* Total amount for this item */}
      <div style={{ minWidth: '110px', fontWeight: '700', fontSize: '15px', color: 'var(--accent)' }}>
        {formatCurrency(item.price * item.quantity)}
      </div>

      {/* Remove Button */}
      <button
        onClick={() => removeFromCart(item.id)}
        style={{
          background: 'none',
          border: 'none',
          color: 'var(--text-secondary)',
          cursor: 'pointer',
          padding: '8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '6px',
          transition: 'all 0.2s'
        }}
        onMouseOver={(e) => e.currentTarget.style.color = 'var(--danger)'}
        onMouseOut={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
};

export default CartItem;
