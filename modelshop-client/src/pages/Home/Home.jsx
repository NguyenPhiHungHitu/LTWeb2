import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import productService from '../../services/productService';
import bannerService from '../../services/bannerService';
import ProductCard from '../../components/specific/ProductCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { ArrowRight, Sparkles, ShieldCheck, HelpCircle, ChevronLeft, ChevronRight } from 'lucide-react';

// Default fallback slides if no backend banners exist
const defaultSlides = [
  {
    title: "Đam Mê Mô Hình Anime",
    subtitle: "Bộ Sưu Tập Figure Chính Hãng",
    description: "Trải nghiệm không gian mô hình scale figure tinh xảo chuẩn Nhật Bản. Nhập mã WELCOME10 giảm ngay 10% đơn hàng đầu tiên.",
    btnText: "KHÁM PHÁ CỬA HÀNG",
    linkUrl: "/shop",
    imageUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='800' height='400' viewBox='0 0 800 400'><rect width='800' height='400' fill='%23131737'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='24' fill='%239d4edd' font-weight='800'>PREMIUM ANIME FIGURES</text></svg>"
  },
  {
    title: "Thách Thức Sự Khéo Léo",
    subtitle: "Mô Hình Lắp Ráp Gundam/Gunpla",
    description: "Đầy đủ các dòng HG, RG, MG, PG từ Bandai. Giao hàng hỏa tốc đóng gói chống sốc 3 lớp bảo vệ hộp tối đa.",
    btnText: "MUA GUNDAM NGAY",
    linkUrl: "/shop",
    imageUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='800' height='400' viewBox='0 0 800 400'><rect width='800' height='400' fill='%230b0e22'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='24' fill='%2300f5d4' font-weight='800'>GUNDAM & PLAMO KITS</text></svg>"
  }
];

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [promoProducts, setPromoProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [slides, setSlides] = useState(defaultSlides);
  const [activeSlide, setActiveSlide] = useState(0);
  const [slideDirection, setSlideDirection] = useState('right');
  const timerRef = useRef(null);

  // Reset and start autoplay timer
  const resetAutoplay = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setSlideDirection('right');
      setActiveSlide(prev => (prev + 1) % slides.length);
    }, 5000);
  };

  useEffect(() => {
    resetAutoplay();
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [slides.length]);

  const goToSlide = (index) => {
    setSlideDirection(index > activeSlide ? 'right' : 'left');
    setActiveSlide(index);
    resetAutoplay();
  };

  const goNext = () => {
    setSlideDirection('right');
    setActiveSlide(prev => (prev + 1) % slides.length);
    resetAutoplay();
  };

  const goPrev = () => {
    setSlideDirection('left');
    setActiveSlide(prev => (prev - 1 + slides.length) % slides.length);
    resetAutoplay();
  };

  useEffect(() => {
    const loadHomeData = async () => {
      setLoading(true);
      try {
        // Fetch banners and products in parallel
        const [bannerRes, featuredRes, bestSellersRes, promoRes] = await Promise.allSettled([
          bannerService.getActiveBanners(),
          productService.getFeaturedProducts(),
          productService.getBestSellers(),
          productService.getPromoProducts()
        ]);

        // Process banners
        if (bannerRes.status === 'fulfilled' && bannerRes.value.data?.data?.length > 0) {
          setSlides(bannerRes.value.data.data);
        }

        // Process featured products
        if (featuredRes.status === 'fulfilled' && featuredRes.value.data?.success) {
          setFeaturedProducts(featuredRes.value.data.data || []);
        }

        // Process best sellers
        if (bestSellersRes.status === 'fulfilled' && bestSellersRes.value.data?.success) {
          setBestSellers(bestSellersRes.value.data.data || []);
        }

        // Process promo products
        if (promoRes.status === 'fulfilled' && promoRes.value.data?.success) {
          setPromoProducts(promoRes.value.data.data || []);
        }
      } catch (err) {
        console.error('Failed to load homepage data', err);
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '56px' }}>
      
      {/* Hero Banner Slideshow - Image Only */}
      <section style={{
        position: 'relative',
        width: '100%',
        height: '420px',
        overflow: 'hidden',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid rgba(255, 255, 255, 0.06)',
        background: 'var(--bg-card)'
      }}>
        {/* Banner Images */}
        {slides.map((slide, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              opacity: activeSlide === i ? 1 : 0,
              transition: 'opacity 0.7s ease-in-out',
              zIndex: activeSlide === i ? 1 : 0
            }}
          >
            <img
              src={slide.imageUrl}
              alt={slide.title || `Banner ${i + 1}`}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                display: 'block'
              }}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='420' viewBox='0 0 1200 420'><rect width='1200' height='420' fill='%23131737'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='24' fill='%239d4edd'>Banner</text></svg>";
              }}
            />
          </div>
        ))}

        {/* Navigation Arrows */}
        {slides.length > 1 && (
          <>
            <button onClick={goPrev} style={{
              position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)',
              zIndex: 3, background: 'rgba(0,0,0,0.45)', border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center',
              justifyContent: 'center', cursor: 'pointer', color: '#fff', transition: 'all 0.2s',
              backdropFilter: 'blur(8px)'
            }} onMouseOver={(e) => e.currentTarget.style.background = 'rgba(157,78,221,0.5)'}
               onMouseOut={(e) => e.currentTarget.style.background = 'rgba(0,0,0,0.45)'}>
              <ChevronLeft size={20} />
            </button>
            <button onClick={goNext} style={{
              position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)',
              zIndex: 3, background: 'rgba(0,0,0,0.45)', border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center',
              justifyContent: 'center', cursor: 'pointer', color: '#fff', transition: 'all 0.2s',
              backdropFilter: 'blur(8px)'
            }} onMouseOver={(e) => e.currentTarget.style.background = 'rgba(157,78,221,0.5)'}
               onMouseOut={(e) => e.currentTarget.style.background = 'rgba(0,0,0,0.45)'}>
              <ChevronRight size={20} />
            </button>
          </>
        )}

        {/* Slide indicator dots */}
        {slides.length > 1 && (
          <div style={{
            position: 'absolute',
            bottom: '16px',
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            gap: '8px',
            zIndex: 3
          }}>
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => goToSlide(i)}
                style={{
                  width: activeSlide === i ? '28px' : '10px',
                  height: '10px',
                  borderRadius: '5px',
                  background: activeSlide === i ? '#fff' : 'rgba(255,255,255,0.4)',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'all 0.3s',
                  boxShadow: activeSlide === i ? '0 0 8px rgba(255,255,255,0.5)' : 'none'
                }}
              />
            ))}
          </div>
        )}
      </section>

      {/* Feature Icons Section */}
      <section style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: '24px'
      }}>
        <div className="glass-card" style={{ padding: '24px', display: 'flex', gap: '16px', alignItems: 'center' }}>
          <div style={{
            background: 'rgba(0, 245, 212, 0.08)',
            color: 'var(--secondary)',
            padding: '12px',
            borderRadius: '12px'
          }}>
            <ShieldCheck size={24} />
          </div>
          <div>
            <h4 style={{ fontSize: '15px', fontWeight: '700', color: '#fff', marginBottom: '4px' }}>Chất Lượng Uy Tín</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>Cam kết 100% chính hãng, nhập trực tiếp từ Nhật Bản.</p>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '24px', display: 'flex', gap: '16px', alignItems: 'center' }}>
          <div style={{
            background: 'rgba(157, 78, 221, 0.08)',
            color: 'var(--primary)',
            padding: '12px',
            borderRadius: '12px'
          }}>
            <Sparkles size={24} />
          </div>
          <div>
            <h4 style={{ fontSize: '15px', fontWeight: '700', color: '#fff', marginBottom: '4px' }}>Đóng Gói Chuyên Nghiệp</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>Hộp carton dầy, chống sốc nhiều lớp, bảo đảm nguyên vẹn box.</p>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '24px', display: 'flex', gap: '16px', alignItems: 'center' }}>
          <div style={{
            background: 'rgba(247, 37, 133, 0.08)',
            color: 'var(--accent)',
            padding: '12px',
            borderRadius: '12px'
          }}>
            <HelpCircle size={24} />
          </div>
          <div>
            <h4 style={{ fontSize: '15px', fontWeight: '700', color: '#fff', marginBottom: '4px' }}>Hỗ Trợ 24/7</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>Đội ngũ tư vấn tận tình, hỗ trợ giải đáp thắc mắc đơn hàng.</p>
          </div>
        </div>
      </section>

      {/* Brand Promos welcome section (Ưu Đãi Thành Viên Mới) */}
      <section className="glass-card" style={{
        padding: '48px',
        textAlign: 'center',
        background: 'linear-gradient(135deg, rgba(157, 78, 221, 0.1), rgba(247, 37, 133, 0.05))',
        border: '1px solid rgba(157, 78, 221, 0.15)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '16px'
      }}>
        <span className="badge" style={{ background: 'var(--secondary)', color: 'var(--bg-primary)', padding: '6px 14px' }}>
          Ưu Đãi Thành Viên Mới
        </span>
        <h2 style={{ fontSize: '30px', fontWeight: '800', color: '#fff', fontFamily: 'var(--font-family-title)', maxWidth: '500px', lineHeight: '1.2' }}>
          Giảm Ngay 10% Cho Đơn Hàng Đầu Tiên
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', maxWidth: '540px', lineHeight: '1.7' }}>
          Nhập mã ưu đãi <strong style={{ color: 'var(--secondary)' }}>WELCOME10</strong> tại màn hình giỏ hàng khi thực hiện đặt đơn hàng mô hình figure đầu tiên tại HungMHShop!
        </p>
        <Link to="/shop" className="btn btn-accent" style={{ padding: '14px 32px', marginTop: '8px' }}>
          Ghé Cửa Hàng Ngay
        </Link>
      </section>

      {/* Featured Figures Grid Section (Mô Hình Nổi Bật) */}
      {featuredProducts.length > 0 && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <h2 style={{ fontSize: '24px', fontWeight: '800', fontFamily: 'var(--font-family-title)', color: '#fff' }}>
                Mô Hình Nổi Bật
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
                Những mô hình figure được cộng đồng đánh giá 5 sao nhiều nhất.
              </p>
            </div>
            
            <Link to="/shop" style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', fontWeight: '600', color: 'var(--secondary)' }} onMouseOver={(e) => e.currentTarget.style.textDecoration = 'underline'} onMouseOut={(e) => e.currentTarget.style.textDecoration = 'none'}>
              <span>Xem tất cả sản phẩm</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner />
          ) : (
            <div className="grid grid-cols-3">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Best Sellers Section (Sản Phẩm Bán Chạy) */}
      {bestSellers.length > 0 && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <h2 style={{ fontSize: '24px', fontWeight: '800', fontFamily: 'var(--font-family-title)', color: '#fff' }}>
                Sản Phẩm Bán Chạy
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
                Những mô hình figure đang bán chạy và được săn đón nhiều nhất tại cửa hàng.
              </p>
            </div>
            
            <Link to="/shop" style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', fontWeight: '600', color: 'var(--secondary)' }} onMouseOver={(e) => e.currentTarget.style.textDecoration = 'underline'} onMouseOut={(e) => e.currentTarget.style.textDecoration = 'none'}>
              <span>Xem sản phẩm bán chạy</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner />
          ) : (
            <div className="grid grid-cols-3">
              {bestSellers.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Promotional Products Section (Sản Phẩm Khuyến Mãi) */}
      {promoProducts.length > 0 && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <h2 style={{ fontSize: '24px', fontWeight: '800', fontFamily: 'var(--font-family-title)', color: '#fff' }}>
                Sản Phẩm Khuyến Mãi
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
                Đừng bỏ lỡ các ưu đãi mô hình figure với mức giá cực kỳ hấp dẫn.
              </p>
            </div>
            
            <Link to="/shop" style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', fontWeight: '600', color: 'var(--secondary)' }} onMouseOver={(e) => e.currentTarget.style.textDecoration = 'underline'} onMouseOut={(e) => e.currentTarget.style.textDecoration = 'none'}>
              <span>Xem tất cả khuyến mãi</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner />
          ) : (
            <div className="grid grid-cols-3">
              {promoProducts.map((product) => (
                <ProductCard 
                  key={product.id} 
                  product={product} 
                />
              ))}
            </div>
          )}
        </section>
      )}

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @media (min-width: 769px) {
          .banner-bg-img { display: block !important; }
          .hero-section { height: 450px !important; }
        }
      `}</style>

    </div>
  );
};

export default Home;
