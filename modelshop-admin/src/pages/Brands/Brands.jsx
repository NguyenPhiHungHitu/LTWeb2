import React, { useState, useEffect } from 'react';
import brandService from '../../services/brandService';
import { Plus, Edit2, Trash2, X } from 'lucide-react';

const Brands = () => {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [currentBrand, setCurrentBrand] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    description: ''
  });
  const [formError, setFormError] = useState('');

  const loadBrands = async () => {
    setLoading(true);
    try {
      const res = await brandService.getAllBrands();
      setBrands(res.data?.data || []);
    } catch (err) {
      console.error('Failed to load brands', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBrands();
  }, []);

  const handleOpenAddModal = () => {
    setCurrentBrand(null);
    setFormData({ name: '', description: '' });
    setFormError('');
    setShowModal(true);
  };

  const handleOpenEditModal = (b) => {
    setCurrentBrand(b);
    setFormData({ name: b.name, description: b.description || '' });
    setFormError('');
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa hãng sản xuất này không?')) {
      try {
        await brandService.deleteBrand(id);
        loadBrands();
      } catch (err) {
        alert(err.response?.data?.message || 'Không thể xóa hãng sản xuất này!');
      }
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name) {
      setFormError('Tên hãng sản xuất là bắt buộc!');
      return;
    }

    try {
      if (currentBrand) {
        await brandService.updateBrand(currentBrand.id, formData);
      } else {
        await brandService.createBrand(formData);
      }
      setShowModal(false);
      loadBrands();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Có lỗi xảy ra khi lưu hãng sản xuất!');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xl)' }}>
      {/* Header title */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '24px', fontWeight: '800' }}>Quản Lý Hãng Sản Xuất</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Quản lý thông tin hãng mô hình (Bandai, Good Smile Company, Kotobukiya, v.v.)</p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenAddModal}>
          <Plus size={16} />
          <span>Thêm hãng sản xuất mới</span>
        </button>
      </div>

      {/* Brands Table */}
      {loading ? (
        <div style={{ color: 'var(--text-secondary)' }}>Đang tải danh sách hãng...</div>
      ) : (
        <div className="table-container glass-panel">
          <table className="admin-table">
            <thead>
              <tr>
                <th style={{ width: '80px' }}>Mã ID</th>
                <th>Tên hãng sản xuất</th>
                <th>Mô tả / Thông tin hãng</th>
                <th style={{ textAlign: 'center', width: '150px' }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {brands.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Chưa có thông tin hãng nào được định nghĩa</td>
                </tr>
              ) : (
                brands.map((b) => (
                  <tr key={b.id}>
                    <td style={{ color: 'var(--text-muted)', fontWeight: '600' }}>#{b.id}</td>
                    <td style={{ fontWeight: '600', color: 'var(--secondary)' }}>{b.name}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{b.description || 'Chưa có mô tả'}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                        <button 
                          className="btn btn-secondary" 
                          style={{ padding: '6px 12px' }} 
                          onClick={() => handleOpenEditModal(b)}
                        >
                          <Edit2 size={14} />
                        </button>
                        <button 
                          className="btn btn-danger" 
                          style={{ padding: '6px 12px' }} 
                          onClick={() => handleDelete(b.id)}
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
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '800' }}>
                {currentBrand ? 'Chỉnh Sửa Hãng Sản Xuất' : 'Thêm Hãng Sản Xuất Mới'}
              </h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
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

            <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="form-group">
                <label className="form-label">Tên hãng sản xuất *</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ví dụ: Bandai Spirits, Kotobukiya"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Mô tả hãng</label>
                <textarea
                  className="form-input"
                  style={{ minHeight: '100px', resize: 'vertical' }}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Mô tả thông tin chi tiết hoặc quốc gia của hãng..."
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '10px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Hủy bỏ
                </button>
                <button type="submit" className="btn btn-primary">
                  Lưu lại
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Brands;
