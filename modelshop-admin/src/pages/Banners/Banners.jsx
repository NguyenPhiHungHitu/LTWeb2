import React, { useState, useEffect } from 'react';
import bannerService from '../../services/bannerService';
import productService from '../../services/productService';
import { Plus, Trash2, X } from 'lucide-react';

const Banners = () => {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const [imageUrl, setImageUrl] = useState('');
  const [formError, setFormError] = useState('');
  const [uploading, setUploading] = useState(false);

  const loadBanners = async () => {
    setLoading(true);
    try {
      const res = await bannerService.getAllBanners();
      setBanners(res.data?.data || []);
    } catch (err) {
      console.error('Failed to load banners', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBanners();
  }, []);

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const uploadData = new FormData();
    uploadData.append('file', file);

    setUploading(true);
    setFormError('');
    try {
      const res = await productService.uploadImage(uploadData);
      if (res.data?.success) {
        const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080';
        setImageUrl(baseUrl + res.data.data);
      } else {
        setFormError(res.data.message || 'Không thể tải ảnh lên!');
      }
    } catch (err) {
      setFormError(err.response?.data?.message || 'Có lỗi khi upload file!');
    } finally {
      setUploading(false);
    }
  };

  const handleOpenAdd = () => {
    setImageUrl('');
    setFormError('');
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc muốn xóa banner này không?')) {
      try {
        await bannerService.deleteBanner(id);
        loadBanners();
      } catch (err) {
        alert(err.response?.data?.message || 'Không thể xóa banner!');
      }
    }
  };

  const handleToggleActive = async (id) => {
    try {
      await bannerService.toggleActive(id);
      loadBanners();
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể đổi trạng thái!');
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();

    if (!imageUrl) {
      setFormError('Vui lòng chọn ảnh banner!');
      return;
    }

    try {
      await bannerService.createBanner({
        title: 'Banner',
        imageUrl: imageUrl,
        active: true
      });
      setShowModal(false);
      loadBanners();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Có lỗi xảy ra khi lưu banner!');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xl)' }}>
      {/* Header title */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '24px', fontWeight: '800' }}>Quản Lý Banner</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Cấu hình slideshow banner hiển thị trên trang chủ của khách hàng</p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenAdd}>
          <Plus size={16} />
          <span>Thêm banner mới</span>
        </button>
      </div>

      {/* Banner Grid */}
      {loading ? (
        <div style={{ color: 'var(--text-secondary)' }}>Đang tải danh sách banner...</div>
      ) : banners.length === 0 ? (
        <div className="glass-panel" style={{ padding: '48px', textAlign: 'center', color: 'var(--text-muted)' }}>
          Chưa có banner nào được tạo. Hãy thêm ảnh banner mới.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
          {banners.map((banner) => (
            <div key={banner.id} className="glass-panel" style={{ overflow: 'hidden', borderRadius: 'var(--radius-lg)', position: 'relative' }}>
              <img
                src={banner.imageUrl}
                alt="Banner"
                style={{
                  width: '100%',
                  height: '180px',
                  objectFit: 'cover',
                  display: 'block'
                }}
                onError={(e) => { e.target.onerror = null; e.target.src = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='180'><rect width='400' height='180' fill='%23222'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='14' fill='%23888'>No Image</text></svg>"; }}
              />
              <div style={{ padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <button
                  onClick={() => handleToggleActive(banner.id)}
                  style={{
                    padding: '4px 12px',
                    fontSize: '12px',
                    fontWeight: '600',
                    borderRadius: '20px',
                    cursor: 'pointer',
                    background: banner.active ? 'rgba(16, 185, 129, 0.15)' : 'rgba(255, 255, 255, 0.05)',
                    border: banner.active ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid var(--glass-border)',
                    color: banner.active ? 'var(--success)' : 'var(--text-secondary)',
                    transition: 'all 0.2s'
                  }}
                >
                  {banner.active ? '✓ Đang hiển thị' : 'Đang ẩn'}
                </button>
                <button
                  className="btn btn-danger"
                  style={{ padding: '6px 10px' }}
                  onClick={() => handleDelete(banner.id)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Modal - Image only */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel" style={{ width: '90%', maxWidth: '500px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '800' }}>Thêm Banner Mới</h3>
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

            <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Image preview */}
              {imageUrl && (
                <div style={{ borderRadius: 'var(--radius-md)', overflow: 'hidden', border: '1px solid var(--glass-border)' }}>
                  <img
                    src={imageUrl}
                    alt="Preview"
                    style={{ width: '100%', height: '200px', objectFit: 'cover', display: 'block' }}
                  />
                </div>
              )}

              {/* Upload button */}
              <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-sm)' }}>
                <label className="form-label">Chọn ảnh banner *</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  style={{ display: 'none' }}
                  id="banner-image-upload"
                  disabled={uploading}
                />
                <label
                  htmlFor="banner-image-upload"
                  className="btn btn-secondary"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: uploading ? 'wait' : 'pointer',
                    margin: 0,
                    padding: '14px',
                    border: '2px dashed var(--glass-border)',
                    background: 'rgba(255,255,255,0.02)'
                  }}
                >
                  {uploading ? 'Đang tải ảnh lên...' : (imageUrl ? 'Chọn ảnh khác' : 'Nhấn để chọn ảnh từ máy tính')}
                </label>
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '6px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Hủy bỏ
                </button>
                <button type="submit" className="btn btn-primary" disabled={uploading}>
                  Lưu banner
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Banners;
