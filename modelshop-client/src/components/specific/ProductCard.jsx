import React from 'react';
import { Link } from 'react-router-dom';
import useCart from '../../hooks/useCart';
import { formatCurrency } from '../../utils/formatters';
import { ShoppingCart } from 'lucide-react';

const ProductCard = ({ product, discountPercent = product.discountPercent || 0 }) => {
  const { addToCart } = useCart();

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, 1);
    alert(`Đã thêm "${product.name}" vào giỏ hàng!`);
  };

  const isOutOfStock = product.stock <= 0;

  return (
    <Link 
      to={`/product/${product.id}`} 
      className="glass-card glass-card-hover"
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        overflow: 'hidden',
        position: 'relative'
      }}
    >
      {/* Stock badge */}
      {isOutOfStock ? (
        <span className="badge" style={{
          position: 'absolute',
          top: '12px',
          left: '12px',
          background: 'var(--danger)',
          color: '#fff',
          zIndex: 2
        }}>
          Hết hàng
        </span>
      ) : product.stock < 5 ? (
        <span className="badge" style={{
          position: 'absolute',
          top: '12px',
          left: '12px',
          background: 'var(--warning)',
          color: '#000',
          zIndex: 2
        }}>
          Chỉ còn {product.stock}
        </span>
      ) : null}

      {/* Discount badge */}
      {discountPercent > 0 && !isOutOfStock && (
        <span className="badge" style={{
          position: 'absolute',
          top: '12px',
          right: '12px',
          background: 'var(--accent)',
          color: '#fff',
          zIndex: 2,
          boxShadow: '0 0 10px var(--accent-glow)'
        }}>
          -{discountPercent}%
        </span>
      )}

      {/* Image container */}
      <div style={{
        position: 'relative',
        width: '100%',
        paddingBottom: '100%', // 1:1 Aspect Ratio
        background: 'rgba(255, 255, 255, 0.01)',
        overflow: 'hidden'
      }}>
        <img
          src={product.imageUrl || 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><rect width="200" height="200" fill="%231e293b"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="14" fill="%2364748b">No Image</text></svg>'}
          alt={product.name}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform 0.5s ease'
          }}
          className="card-image"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><rect width="200" height="200" fill="%231e293b"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="14" fill="%2364748b">No Image</text></svg>';
          }}
        />
      </div>

      {/* Product info */}
      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', flexGrow: 1, gap: '8px' }}>
        {/* Brand & Scale */}
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-secondary)' }}>
          <span style={{ fontWeight: '700', textTransform: 'uppercase', color: 'var(--secondary)' }}>
            {product.brandName}
          </span>
          {product.scale && <span>{product.scale}</span>}
        </div>

        {/* Title */}
        <h4 style={{
          fontSize: '15px',
          fontWeight: '700',
          color: 'var(--text-primary)',
          height: '42px',
          overflow: 'hidden',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          lineHeight: '21px'
        }}>
          {product.name}
        </h4>

        {/* Rating and Reviews */}
        {(product.rating > 0 || product.fiveStarCount > 0) && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', marginTop: '2px' }}>
            <span style={{ color: '#ffb800', fontSize: '14px' }}>★</span>
            <span style={{ fontWeight: '700', color: '#fff' }}>{product.rating ? product.rating.toFixed(1) : '5.0'}</span>
            {product.fiveStarCount > 0 && (
              <span style={{ color: 'var(--text-secondary)', fontSize: '11px' }}>
                ({product.fiveStarCount} lượt 5★)
              </span>
            )}
          </div>
        )}

        {/* Price & Buy Button */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: 'auto',
          paddingTop: '8px'
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            {discountPercent > 0 && (
              <span style={{
                fontSize: '11px',
                color: 'var(--text-secondary)',
                textDecoration: 'line-through'
              }}>
                {formatCurrency(product.price)}
              </span>
            )}
            <span style={{
              fontFamily: 'var(--font-family-title)',
              fontWeight: '800',
              fontSize: '16px',
              color: discountPercent > 0 ? 'var(--secondary)' : 'var(--accent)'
            }}>
              {formatCurrency(discountPercent > 0 
                ? Math.round(product.price * (1 - discountPercent / 100)) 
                : product.price)}
            </span>
          </div>

          <button
            onClick={handleQuickAdd}
            disabled={isOutOfStock}
            className="btn btn-primary"
            style={{
              padding: '8px',
              borderRadius: '8px',
              minWidth: '36px',
              height: '36px'
            }}
          >
            <ShoppingCart size={16} />
          </button>
        </div>
      </div>

      <style>{`
        .glass-card:hover .card-image {
          transform: scale(1.08);
        }
      `}</style>
    </Link>
  );
};

export default ProductCard;
