import React, { useState, useEffect } from 'react';
import productService from '../../services/productService';
import brandService from '../../services/brandService';
import categoryService from '../../services/categoryService';
import { formatCurrency } from '../../utils/formatters';
import useDebounce from '../../hooks/useDebounce';
import { Search, Plus, Edit2, Trash2, X } from 'lucide-react';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Search & Filter
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 400);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // Modals state
  const [showModal, setShowModal] = useState(false);
  const [currentProduct, setCurrentProduct] = useState(null); // null means adding new product
  
  // Form fields
  const [formData, setFormData] = useState({
    name: '',
    scale: '',
    series: '',
    price: '',
    stock: '',
    imageUrl: '',
    description: '',
    brandId: '',
    categoryId: '',
    discountPercent: '',
    rating: '',
    fiveStarCount: ''
  });

  const [formError, setFormError] = useState('');
  const [uploading, setUploading] = useState(false);

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const uploadData = new FormData();
    uploadData.append('file', file);

    setUploading(true);
    setFormError('');
    try {
      const res = await productService.uploadImage(uploadData);
      if (res.data.success) {
        const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080';
        setFormData(prev => ({ ...prev, imageUrl: baseUrl + res.data.data }));
      } else {
        setFormError(res.data.message || 'Không thể upload ảnh!');
      }
    } catch (err) {
      setFormError(err.response?.data?.message || 'Có lỗi xảy ra khi upload file!');
    } finally {
      setUploading(false);
    }
  };

  useEffect(() => {
    const loadFilters = async () => {
      try {
        const [brandsRes, categoriesRes] = await Promise.all([
          brandService.getAllBrands(),
          categoryService.getAllCategories()
        ]);
        setBrands(brandsRes.data?.data || []);
        setCategories(categoriesRes.data?.data || []);
      } catch (err) {
        console.error('Failed to load filters', err);
      }
    };
    loadFilters();
  }, []);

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
      
      // Filter list on client for categories/brands if selected
      if (selectedCategory) {
        list = list.filter(p => p.categoryId === Number(selectedCategory));
      }
      if (selectedBrand) {
        list = list.filter(p => p.brandId === Number(selectedBrand));
      }

      setProducts(list);
    } catch (err) {
      console.error('Failed to load products', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setCurrentPage(1);
    loadProducts();
  }, [debouncedSearch, selectedCategory, selectedBrand]);

  const handleOpenAddModal = () => {
    setCurrentProduct(null);
    setFormData({
      name: '',
      scale: '',
      series: '',
      price: '',
      stock: '',
      imageUrl: '',
      description: '',
      brandId: brands[0]?.id || '',
      categoryId: categories[0]?.id || '',
      discountPercent: '',
      rating: '',
      fiveStarCount: ''
    });
    setFormError('');
    setShowModal(true);
  };

  const handleOpenEditModal = (product) => {
    setCurrentProduct(product);
    setFormData({
      name: product.name,
      scale: product.scale || '',
      series: product.series || '',
      price: product.price,
      stock: product.stock,
      imageUrl: product.imageUrl || '',
      description: product.description || '',
      brandId: product.brandId,
      categoryId: product.categoryId,
      discountPercent: product.discountPercent !== undefined ? product.discountPercent : 0,
      rating: product.rating !== undefined ? product.rating : 0.0,
      fiveStarCount: product.fiveStarCount !== undefined ? product.fiveStarCount : 0
    });
    setFormError('');
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa mô hình này không?')) {
      try {
        await productService.deleteProduct(id);
        loadProducts();
      } catch (err) {
        alert(err.response?.data?.message || 'Không thể xóa mô hình này!');
      }
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const { name, price, stock, brandId, categoryId } = formData;
    
    if (!name || price === '' || stock === '' || !brandId || !categoryId) {
      setFormError('Vui lòng điền đầy đủ các thông tin bắt buộc (*)');
      return;
    }

    try {
      const payload = {
        ...formData,
        price: Number(price),
        stock: Number(stock),
        brandId: Number(brandId),
        categoryId: Number(categoryId),
        discountPercent: formData.discountPercent !== '' ? Number(formData.discountPercent) : 0,
        rating: formData.rating !== '' ? Number(formData.rating) : 0.0,
        fiveStarCount: formData.fiveStarCount !== '' ? Number(formData.fiveStarCount) : 0
      };

      if (currentProduct) {
        await productService.updateProduct(currentProduct.id, payload);
      } else {
        await productService.createProduct(payload);
      }
      setShowModal(false);
      loadProducts();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Có lỗi xảy ra khi lưu thông tin!');
    }
  };

  const pageSize = 5;
  const totalItems = products.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);
  const paginatedProducts = products.slice(startIndex, startIndex + pageSize);

  // Auto-adjust currentPage when products count decreases (e.g. deletion or filtering)
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [products, totalPages, currentPage]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xl)' }}>
      {/* Header title */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '24px', fontWeight: '800' }}>Quản Lý Mô Hình</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Danh sách sản phẩm mô hình đồ chơi anime/scale figure trong kho</p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenAddModal}>
          <Plus size={16} />
          <span>Thêm mô hình mới</span>
        </button>
      </div>

      {/* Filters bar */}
      <div className="glass-panel" style={{
        padding: '16px 24px',
        display: 'flex',
        flexWrap: 'wrap',
        gap: 'var(--spacing-md)',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        {/* Search Input */}
        <div style={{ position: 'relative', flex: '1', minWidth: '240px' }}>
          <Search size={18} style={{
            position: 'absolute',
            left: '12px',
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--text-muted)'
          }} />
          <input
            type="text"
            className="form-input"
            style={{ paddingLeft: '38px' }}
            placeholder="Tìm kiếm theo tên mô hình..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Dropdowns */}
        <div style={{ display: 'flex', gap: 'var(--spacing-md)', flexWrap: 'wrap' }}>
          <select
            className="form-input"
            style={{ width: '180px' }}
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="">-- Tất cả danh mục --</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>

          <select
            className="form-input"
            style={{ width: '180px' }}
            value={selectedBrand}
            onChange={(e) => setSelectedBrand(e.target.value)}
          >
            <option value="">-- Tất cả hãng --</option>
            {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </div>
      </div>

      {/* Products Table */}
      <>
        <div className="table-container glass-panel" style={{ minHeight: '480px', position: 'relative' }}>
          {loading && (
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(10, 12, 22, 0.45)',
              backdropFilter: 'blur(3px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 5,
              borderRadius: 'var(--radius-md)'
            }}>
              <div style={{
                width: '36px',
                height: '36px',
                border: '3px solid rgba(255, 255, 255, 0.1)',
                borderTop: '3px solid var(--primary)',
                borderRadius: '50%',
                animation: 'spin 0.8s linear infinite'
              }} />
            </div>
          )}

          <table className="admin-table" style={{ opacity: loading ? 0.6 : 1, transition: 'opacity 0.2s ease' }}>
            <thead>
              <tr>
                <th>Ảnh</th>
                <th>Tên sản phẩm</th>
                <th>Hãng</th>
                <th>Danh mục</th>
                <th>Thông số (Tỷ lệ/Dòng)</th>
                <th>Giá bán</th>
                <th>Số lượng</th>
                <th style={{ textAlign: 'center' }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {products.length === 0 && !loading ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Không tìm thấy mô hình nào</td>
                </tr>
              ) : (
                paginatedProducts.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <img 
                        src={product.imageUrl || 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 60 60"><rect width="60" height="60" fill="%231e293b"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="10" fill="%2364748b">No Image</text></svg>'} 
                        alt={product.name}
                        style={{
                          width: '50px',
                          height: '50px',
                          objectFit: 'cover',
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--glass-border)'
                        }}
                        onError={(e) => { 
                          e.target.onerror = null; 
                          e.target.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 60 60"><rect width="60" height="60" fill="%231e293b"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="10" fill="%2364748b">No Image</text></svg>'; 
                        }}
                      />
                    </td>
                    <td style={{ fontWeight: '600', maxWidth: '240px' }}>{product.name}</td>
                    <td><span style={{ color: 'var(--secondary)', fontWeight: '600' }}>{product.brandName}</span></td>
                    <td>{product.categoryName}</td>
                    <td style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                      <div>Tỷ lệ: {product.scale || 'N/A'}</div>
                      <div style={{ fontSize: '11px', opacity: 0.8 }}>Series: {product.series || 'N/A'}</div>
                    </td>
                    <td style={{ fontWeight: '700', color: 'var(--accent)' }}>{formatCurrency(product.price)}</td>
                    <td style={{ fontWeight: '600', color: product.stock < 5 ? 'var(--danger)' : 'var(--text-primary)' }}>
                      {product.stock} {product.stock < 5 && '(Sắp hết)'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                        <button 
                          className="btn btn-secondary" 
                          style={{ padding: '6px 12px' }} 
                          onClick={() => handleOpenEditModal(product)}
                        >
                          <Edit2 size={14} />
                        </button>
                        <button 
                          className="btn btn-danger" 
                          style={{ padding: '6px 12px' }} 
                          onClick={() => handleDelete(product.id)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: 'var(--spacing-md)',
              padding: '12px 24px',
            }} className="glass-panel">
              <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                Hiển thị <span style={{ color: 'var(--text-primary)', fontWeight: '600' }}>{startIndex + 1}-{endIndex}</span> trong tổng số <span style={{ color: 'var(--text-primary)', fontWeight: '600' }}>{totalItems}</span> mô hình
              </div>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <button
                  className="btn btn-secondary"
                  style={{
                    padding: '6px 12px',
                    fontSize: '13px',
                    opacity: currentPage === 1 ? 0.5 : 1,
                    cursor: currentPage === 1 ? 'not-allowed' : 'pointer'
                  }}
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                >
                  Trang trước
                </button>
                
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    className={`btn ${currentPage === page ? 'btn-primary' : 'btn-secondary'}`}
                    style={{
                      padding: '6px 12px',
                      fontSize: '13px',
                      minWidth: '36px',
                      background: currentPage === page ? 'linear-gradient(135deg, var(--primary), var(--primary-hover))' : 'rgba(255, 255, 255, 0.05)',
                      boxShadow: currentPage === page ? '0 4px 10px rgba(139, 92, 246, 0.25)' : 'none'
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
                    fontSize: '13px',
                    opacity: currentPage === totalPages ? 0.5 : 1,
                    cursor: currentPage === totalPages ? 'not-allowed' : 'pointer'
                  }}
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                >
                  Trang sau
                </button>
              </div>
            </div>
          )}
        </>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel" style={{ width: '90%', maxWidth: '650px', maxHeight: '90vh', overflowY: 'auto' }}>
            {/* Modal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '800' }}>
                {currentProduct ? 'Chỉnh Sửa Mô Hình' : 'Thêm Mô Hình Mới'}
              </h3>
              <button 
                onClick={() => setShowModal(false)}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            {formError && (
              <div style={{
                padding: '12px',
                background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                borderRadius: '4px',
                color: 'var(--danger)',
                fontSize: '13px',
                marginBottom: '16px'
              }}>{formError}</div>
            )}

            {/* Modal Form */}
            <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              
              <div className="form-group">
                <label className="form-label">Tên mô hình *</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ví dụ: Gundam PG 1/60 Unleashed RX-78-2"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div className="form-group">
                  <label className="form-label">Danh mục *</label>
                  <select
                    className="form-input"
                    value={formData.categoryId}
                    onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                  >
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Hãng sản xuất *</label>
                  <select
                    className="form-input"
                    value={formData.brandId}
                    onChange={(e) => setFormData({ ...formData, brandId: e.target.value })}
                  >
                    {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div className="form-group">
                  <label className="form-label">Tỷ lệ (Scale)</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.scale}
                    onChange={(e) => setFormData({ ...formData, scale: e.target.value })}
                    placeholder="Ví dụ: 1/60, 1/144, 1/7"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Dòng sản phẩm (Series)</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.series}
                    onChange={(e) => setFormData({ ...formData, series: e.target.value })}
                    placeholder="Ví dụ: Gundam, One Piece"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div className="form-group">
                  <label className="form-label">Giá bán (VNĐ) *</label>
                  <input
                    type="number"
                    className="form-input"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    placeholder="Nhập giá mô hình"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Số lượng tồn *</label>
                  <input
                    type="number"
                    className="form-input"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    placeholder="Số lượng hàng"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px' }}>
                <div className="form-group">
                  <label className="form-label">Khuyến mãi (%)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={formData.discountPercent}
                    onChange={(e) => setFormData({ ...formData, discountPercent: e.target.value })}
                    placeholder="Ví dụ: 10, 15, 20"
                    min="0"
                    max="100"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Đánh giá (Sao)</label>
                  <input
                    type="number"
                    step="0.1"
                    className="form-input"
                    value={formData.rating}
                    onChange={(e) => setFormData({ ...formData, rating: e.target.value })}
                    placeholder="Ví dụ: 4.8"
                    min="0"
                    max="5"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Số lượt 5 sao</label>
                  <input
                    type="number"
                    className="form-input"
                    value={formData.fiveStarCount}
                    onChange={(e) => setFormData({ ...formData, fiveStarCount: e.target.value })}
                    placeholder="Ví dụ: 25"
                    min="0"
                  />
                </div>
              </div>

              <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-sm)' }}>
                <label className="form-label">Ảnh sản phẩm</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  {formData.imageUrl && (
                    <img 
                      src={formData.imageUrl} 
                      alt="Preview" 
                      style={{
                        width: '80px',
                        height: '80px',
                        objectFit: 'cover',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--glass-border)'
                      }} 
                    />
                  )}
                  <div style={{ flex: 1 }}>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      style={{ display: 'none' }}
                      id="product-image-upload"
                      disabled={uploading}
                    />
                    <label 
                      htmlFor="product-image-upload" 
                      className="btn btn-secondary"
                      style={{ display: 'inline-flex', cursor: 'pointer', margin: 0 }}
                    >
                      {uploading ? 'Đang tải ảnh lên...' : 'Chọn ảnh từ laptop'}
                    </label>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '6px' }}>
                      Chấp nhận các định dạng PNG, JPG, JPEG.
                    </div>
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Mô tả sản phẩm</label>
                <textarea
                  className="form-input"
                  style={{ minHeight: '80px', resize: 'vertical' }}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Thông tin thêm về sản phẩm..."
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '10px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Hủy bỏ
                </button>
                <button type="submit" className="btn btn-primary">
                  Lưu thay đổi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
