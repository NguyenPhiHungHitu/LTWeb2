import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import productService from '../../services/productService';
import ProductCard from '../../components/specific/ProductCard';
import Breadcrumb from '../../components/layout/Breadcrumb';
import useDebounce from '../../hooks/useDebounce';
import { Search, SlidersHorizontal, ChevronLeft, ChevronRight } from 'lucide-react';

const Shop = () => {
  const location = useLocation();

  // Load query params from URL
  const queryParams = new URLSearchParams(location.search);
  const initialSearch = queryParams.get('search') || '';

  // Core product listings state
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters State
  const [search, setSearch] = useState(initialSearch);
  const debouncedSearch = useDebounce(search, 300);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('');
  const [priceRange, setPriceRange] = useState('');
  const [sortBy, setSortBy] = useState('');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  // Sync initial URL search changes
  useEffect(() => {
    const term = new URLSearchParams(location.search).get('search') || '';
    setSearch(term);
  }, [location.search]);

  // Load categories & brands filters on mount
  useEffect(() => {
    const fetchFilters = async () => {
      try {
        const [categoriesRes, brandsRes] = await Promise.all([
          productService.getAllCategories(),
          productService.getAllBrands()
        ]);
        setCategories(categoriesRes.data?.data || []);
        setBrands(brandsRes.data?.data || []);
      } catch (err) {
        console.error('Failed to load shop filters', err);
      }
    };
    fetchFilters();
  }, []);

  // Fetch and Filter products on state changes
  const loadProducts = async () => {
    setLoading(true);
    try {
      let res;
      if (debouncedSearch) {
        res = await productService.searchProducts(debouncedSearch);
      } else {
        res = await productService.getAllProducts();
      }

      let list = res.data?.data || [];

      // Filter by category
      if (selectedCategory) {
        list = list.filter(p => p.categoryId === Number(selectedCategory));
      }
      
      // Filter by brand
      if (selectedBrand) {
        list = list.filter(p => p.brandId === Number(selectedBrand));
      }

      // Filter by price range
      if (priceRange) {
        if (priceRange === 'under500') {
          list = list.filter(p => p.price < 500000);
        } else if (priceRange === '500to1000') {
          list = list.filter(p => p.price >= 500000 && p.price <= 1000000);
        } else if (priceRange === '1000to2000') {
          list = list.filter(p => p.price > 1000000 && p.price <= 2000000);
        } else if (priceRange === 'over2000') {
          list = list.filter(p => p.price > 2000000);
        }
      }

      // Sort
      if (sortBy) {
        if (sortBy === 'priceAsc') {
          list.sort((a, b) => a.price - b.price);
        } else if (sortBy === 'priceDesc') {
          list.sort((a, b) => b.price - a.price);
        } else if (sortBy === 'nameAsc') {
          list.sort((a, b) => a.name.localeCompare(b.name));
        }
      }

      setProducts(list);
    } catch (err) {
      console.error('Failed to load products list', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setCurrentPage(1);
    loadProducts();
  }, [debouncedSearch, selectedCategory, selectedBrand, priceRange, sortBy]);

  // Pagination math
  const totalItems = products.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);
  const paginatedProducts = products.slice(startIndex, startIndex + pageSize);

  // Auto-adjust page boundaries on product length shrinkages
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [products, totalPages, currentPage]);

  return (
    <div>
      <Breadcrumb items={[{ label: 'Danh sách mô hình', path: '/shop' }]} />

      <div style={{ display: 'flex', gap: '32px', flexWrap: 'wrap' }} className="shop-layout">
        
        {/* Left sidebar filters */}
        <aside className="glass-card" style={{
          flex: '1',
          minWidth: '260px',
          maxWidth: '300px',
          padding: '24px',
          height: 'fit-content',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px'
        }} className="shop-sidebar">
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--secondary)', borderBottom: '1px solid var(--glass-border)', paddingBottom: '12px' }}>
            <SlidersHorizontal size={18} />
            <h3 style={{ fontSize: '16px', fontWeight: '800', fontFamily: 'var(--font-family-title)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Bộ Lọc Tìm Kiếm
            </h3>
          </div>

          {/* Search box */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" style={{ fontSize: '11px' }}>Từ khóa</label>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                placeholder="Tìm tên mô hình..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="form-input"
                style={{ paddingRight: '40px' }}
              />
              <Search size={16} style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
            </div>
          </div>

          {/* Category Filter */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" style={{ fontSize: '11px' }}>Danh mục sản phẩm</label>
            <select
              className="form-input"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="">-- Tất cả danh mục --</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* Brand Filter */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" style={{ fontSize: '11px' }}>Hãng sản xuất</label>
            <select
              className="form-input"
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
            >
              <option value="">-- Tất cả các hãng --</option>
              {brands.map(b => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </div>

          {/* Price Range Filter */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" style={{ fontSize: '11px' }}>Mức giá bán</label>
            <select
              className="form-input"
              value={priceRange}
              onChange={(e) => setPriceRange(e.target.value)}
            >
              <option value="">-- Tất cả mức giá --</option>
              <option value="under500">Dưới 500.000 đ</option>
              <option value="500to1000">500.000 đ - 1.000.000 đ</option>
              <option value="1000to2000">1.000.000 đ - 2.000.000 đ</option>
              <option value="over2000">Trên 2.000.000 đ</option>
            </select>
          </div>

          {/* Reset Filters button */}
          <button
            onClick={() => {
              setSearch('');
              setSelectedCategory('');
              setSelectedBrand('');
              setPriceRange('');
              setSortBy('');
            }}
            className="btn btn-secondary"
            style={{ width: '100%', fontSize: '13px', padding: '10px' }}
          >
            Xóa bộ lọc
          </button>

        </aside>

        {/* Right side: Product catalog grid & sorts */}
        <div style={{ flex: '3', minWidth: '320px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Sorting panel & count indicators */}
          <div className="glass-card" style={{ padding: '12px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
            <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
              Tìm thấy <strong style={{ color: '#fff' }}>{totalItems}</strong> mô hình phù hợp
            </span>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '700' }}>Sắp xếp</span>
              <select
                className="form-input"
                style={{ width: '180px', padding: '8px 12px', fontSize: '13px' }}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="">Mặc định</option>
                <option value="priceAsc">Giá thấp đến cao</option>
                <option value="priceDesc">Giá cao xuống thấp</option>
                <option value="nameAsc">Tên A - Z</option>
              </select>
            </div>
          </div>

          {/* Catalog grid displaying max 5 products when paginated */}
          {loading ? (
            <div className="glass-card" style={{ padding: '64px 0', minHeight: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div className="spinner spinner-large" />
            </div>
          ) : paginatedProducts.length === 0 ? (
            <div className="glass-card" style={{ padding: '64px 32px', textAlign: 'center', color: 'var(--text-muted)', minHeight: '300px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              Không tìm thấy mô hình nào khớp với tiêu chí lựa chọn.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {/* Product grid wrapper */}
              <div className="grid grid-cols-3" style={{ minHeight: '360px' }}>
                {paginatedProducts.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* Pagination controls (shows max 5 products per page) */}
              {totalPages > 1 && (
                <div className="glass-card" style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '12px 24px',
                  marginTop: '12px'
                }}>
                  <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                    Hiển thị <strong>{startIndex + 1}-{endIndex}</strong> trên <strong>{totalItems}</strong> mô hình
                  </div>
                  
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <button
                      className="btn btn-secondary"
                      style={{
                        padding: '6px 12px',
                        fontSize: '12px',
                        opacity: currentPage === 1 ? 0.4 : 1,
                        cursor: currentPage === 1 ? 'not-allowed' : 'pointer'
                      }}
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    >
                      <ChevronLeft size={14} />
                    </button>
                    
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                      <button
                        key={page}
                        className={`btn ${currentPage === page ? 'btn-primary' : 'btn-secondary'}`}
                        style={{
                          padding: '6px 12px',
                          fontSize: '12px',
                          minWidth: '32px',
                          background: currentPage === page ? 'linear-gradient(135deg, var(--primary), var(--primary-hover))' : 'rgba(255, 255, 255, 0.03)',
                          boxShadow: currentPage === page ? '0 4px 10px rgba(157, 78, 221, 0.25)' : 'none'
                        }}
                        onClick={() => setCurrentPage(page)}
                      >
                        {page}
                      </button>
                    ))}

                    <button
                      className="btn btn-secondary"
                      style={{
                        padding: '6px 12px',
                        fontSize: '12px',
                        opacity: currentPage === totalPages ? 0.4 : 1,
                        cursor: currentPage === totalPages ? 'not-allowed' : 'pointer'
                      }}
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    >
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

        </div>
      </div>

      <style>{`
        @media (max-width: 968px) {
          .shop-layout {
            flex-direction: column !important;
          }
          .shop-sidebar {
            max-width: 100% !important;
            width: 100% !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Shop;
