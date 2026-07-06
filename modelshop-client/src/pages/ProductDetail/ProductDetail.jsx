import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import productService from '../../services/productService';
import useCart from '../../hooks/useCart';
import { formatCurrency } from '../../utils/formatters';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Breadcrumb from '../../components/layout/Breadcrumb';
import { ShoppingCart, Heart, PackageCheck, Truck, ShieldCheck, ArrowLeft } from 'lucide-react';

const ProductDetail = () => {
  const { id } = useParams();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const loadProduct = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await productService.getProductById(id);
        if (res.data?.success) {
          setProduct(res.data.data);
        } else {
          setError(res.data?.message || 'Không thể lấy thông tin sản phẩm.');
        }
      } catch (err) {
        console.error('Failed to load product details', err);
        setError('Không tìm thấy mô hình yêu cầu hoặc hệ thống đang gặp lỗi.');
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
  }, [id]);

  const handleQtyChange = (val) => {
    setQuantity(prev => {
      const target = prev + val;
      const max = product.stock !== undefined ? product.stock : 99;
      return Math.max(1, Math.min(target, max));
    });
  };

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product, quantity);
    alert(`Đã thêm ${quantity} mô hình "${product.name}" vào giỏ hàng!`);
  };

  const handleBuyNow = () => {
    if (!product) return;
    addToCart(product, quantity);
    navigate('/cart');
  };

  if (loading) return <LoadingSpinner fullPage />;

  if (error || !product) {
    return (
      <div style={{ textAlign: 'center', padding: '64px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
        <p style={{ color: 'var(--danger)', fontWeight: '700' }}>{error || 'Không tìm thấy thông tin mô hình!'}</p>
        <Link to="/shop" className="btn btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
          <ArrowLeft size={16} />
          <span>Quay lại cửa hàng</span>
        </Link>
      </div>
    );
  }

  const isOutOfStock = product.stock <= 0;

  return (
    <div>
      <Breadcrumb items={[
        { label: 'Cửa hàng', path: '/shop' },
        { label: product.name, path: `/product/${product.id}` }
      ]} />

      <div style={{ display: 'flex', gap: '48px', flexWrap: 'wrap' }} className="detail-container">
        
        {/* Left Side: Product Image Display */}
        <div style={{ flex: '1', minWidth: '300px', maxWidth: '500px' }} className="detail-image-box">
          <div className="glass-card" style={{
            position: 'relative',
            width: '100%',
            paddingBottom: '100%', // 1:1 square
            overflow: 'hidden',
            borderRadius: 'var(--radius-md)'
          }}>
            <img
              src={product.imageUrl || 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300"><rect width="300" height="300" fill="%231e293b"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="16" fill="%2364748b">No Image</text></svg>'}
              alt={product.name}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover'
              }}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300"><rect width="300" height="300" fill="%231e293b"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="16" fill="%2364748b">No Image</text></svg>';
              }}
            />
          </div>
        </div>

        {/* Right Side: Product Details & Purchase Controls */}
        <div style={{ flex: '1.2', minWidth: '320px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div>
            {/* Brand & Category badges */}
            <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
              <span className="badge" style={{ background: 'rgba(0, 245, 212, 0.08)', color: 'var(--secondary)' }}>
                Hãng: {product.brandName}
              </span>
              <span className="badge" style={{ background: 'rgba(157, 78, 221, 0.08)', color: 'var(--primary)' }}>
                {product.categoryName}
              </span>
            </div>

            <h1 style={{ fontSize: '28px', fontWeight: '800', color: '#fff', marginBottom: '8px' }}>
              {product.name}
            </h1>
            
            <div style={{ display: 'flex', alignItems: 'baseline', marginTop: '12px', flexWrap: 'wrap', gap: '12px' }}>
              {product.discountPercent > 0 && (
                <span style={{
                  fontSize: '16px',
                  color: 'var(--text-secondary)',
                  textDecoration: 'line-through',
                  fontWeight: '600'
                }}>
                  {formatCurrency(product.price)}
                </span>
              )}
              <p style={{
                fontFamily: 'var(--font-family-title)',
                fontSize: '24px',
                fontWeight: '800',
                color: 'var(--accent)',
                margin: 0
              }}>
                {formatCurrency(product.discountPercent > 0 
                  ? Math.round(product.price * (1 - product.discountPercent / 100)) 
                  : product.price)}
              </p>
              {product.discountPercent > 0 && (
                <span className="badge" style={{
                  background: 'var(--accent)',
                  color: '#fff',
                  boxShadow: '0 0 10px var(--accent-glow)',
                  fontSize: '11px',
                  padding: '4px 8px'
                }}>
                  -{product.discountPercent}%
                </span>
              )}
            </div>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid var(--glass-border)' }} />

          {/* Core Specs specs sheet brief */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', color: 'var(--text-secondary)' }}>
            <div>
              Tỷ lệ (Scale): <strong style={{ color: '#fff' }}>{product.scale || 'Chưa cập nhật'}</strong>
            </div>
            <div>
              Dòng (Series): <strong style={{ color: '#fff' }}>{product.series || 'Chưa cập nhật'}</strong>
            </div>
            <div>
              Trạng thái kho hàng: {isOutOfStock ? (
                <span style={{ color: 'var(--danger)', fontWeight: '700' }}>Tạm hết hàng</span>
              ) : (
                <span style={{ color: 'var(--success)', fontWeight: '700' }}>Còn hàng (Tồn: {product.stock})</span>
              )}
            </div>
          </div>

          {/* Add to cart / Purchase block */}
          {!isOutOfStock && (
            <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
              {/* Quantity selector */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', border: '1px solid var(--glass-border)', padding: '4px' }}>
                <button 
                  onClick={() => handleQtyChange(-1)} 
                  disabled={quantity <= 1}
                  style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', display: 'flex', padding: '8px', opacity: quantity <= 1 ? 0.3 : 1 }}
                >
                  -
                </button>
                <span style={{ minWidth: '40px', textAlign: 'center', fontSize: '15px', fontWeight: '700' }}>
                  {quantity}
                </span>
                <button 
                  onClick={() => handleQtyChange(1)} 
                  disabled={quantity >= product.stock}
                  style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', display: 'flex', padding: '8px', opacity: quantity >= product.stock ? 0.3 : 1 }}
                >
                  +
                </button>
              </div>

              {/* Purchase triggers */}
              <button 
                onClick={handleAddToCart}
                className="btn btn-primary" 
                style={{ padding: '12px 24px', display: 'flex', alignItems: 'center', gap: '10px' }}
              >
                <ShoppingCart size={18} />
                <span>THÊM VÀO GIỎ HÀNG</span>
              </button>

              <button 
                onClick={handleBuyNow}
                className="btn btn-accent" 
                style={{ padding: '12px 32px', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '800' }}
              >
                <span>MUA NGAY</span>
              </button>
            </div>
          )}

          {/* Shop Services brief details */}
          <div className="glass-card" style={{ padding: '16px 20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', fontSize: '12px' }} className="specs-grid">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-secondary)' }}>
              <Truck size={16} style={{ color: 'var(--secondary)' }} />
              <span>Giao hàng toàn quốc</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-secondary)' }}>
              <PackageCheck size={16} style={{ color: 'var(--secondary)' }} />
              <span>Mô hình chính hãng 100%</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-secondary)' }}>
              <ShieldCheck size={16} style={{ color: 'var(--secondary)' }} />
              <span>Đổi trả 7 ngày nếu có lỗi</span>
            </div>
          </div>

          {/* Description tabs */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '12px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '800', fontFamily: 'var(--font-family-title)', color: '#fff', borderBottom: '1px solid var(--glass-border)', paddingBottom: '8px' }}>
              MÔ TẢ MÔ HÌNH
            </h3>
            <p style={{
              fontSize: '14px',
              color: 'var(--text-secondary)',
              lineHeight: '1.7',
              whiteSpace: 'pre-line'
            }}>
              {product.description || 'Hiện sản phẩm chưa có mô tả chi tiết từ hệ thống. Quý khách vui lòng liên hệ CSKH để biết thêm thông số.'}
            </p>
          </div>

        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .detail-container {
            flex-direction: column !important;
          }
          .detail-image-box {
            max-width: 100% !important;
            width: 100% !important;
          }
          .specs-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};

export default ProductDetail;
