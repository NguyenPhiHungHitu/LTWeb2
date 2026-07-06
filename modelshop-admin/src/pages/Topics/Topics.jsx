import React, { useState, useEffect } from 'react';
import topicService from '../../services/topicService';
import useAuth from '../../hooks/useAuth';
import { Plus, Edit2, Trash2, X } from 'lucide-react';

const Topics = () => {
  const { user } = useAuth();
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [currentTopic, setCurrentTopic] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    sortOrder: 1,
    description: '',
    status: 1
  });
  const [formError, setFormError] = useState('');

  const loadTopics = async () => {
    setLoading(true);
    try {
      const res = await topicService.getAllTopics();
      setTopics(res.data?.data || []);
    } catch (err) {
      console.error('Failed to load topics', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTopics();
  }, []);

  const handleOpenAddModal = () => {
    setCurrentTopic(null);
    setFormData({ name: '', slug: '', sortOrder: 1, description: '', status: 1 });
    setFormError('');
    setShowModal(true);
  };

  const handleOpenEditModal = (topic) => {
    setCurrentTopic(topic);
    setFormData({
      name: topic.name,
      slug: topic.slug,
      sortOrder: topic.sortOrder || 1,
      description: topic.description || '',
      status: topic.status || 1
    });
    setFormError('');
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa chủ đề này? Tất cả bài viết thuộc chủ đề này có thể bị ảnh hưởng!')) {
      try {
        await topicService.deleteTopic(id);
        loadTopics();
      } catch (err) {
        alert(err.response?.data?.message || 'Không thể xóa chủ đề này!');
      }
    }
  };

  const handleNameChange = (e) => {
    const val = e.target.value;
    const slugVal = val.toLowerCase()
      .replace(/[^a-z0-9 -]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
    setFormData(prev => ({ ...prev, name: val, slug: slugVal }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.slug) {
      setFormError('Tên và Slug chủ đề là bắt buộc!');
      return;
    }

    try {
      const payload = {
        ...formData,
        createdBy: currentTopic ? currentTopic.createdBy : (user?.id || 1),
        updatedBy: user?.id || 1
      };

      if (currentTopic) {
        await topicService.updateTopic(currentTopic.id, payload);
      } else {
        await topicService.createTopic(payload);
      }
      setShowModal(false);
      loadTopics();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Có lỗi xảy ra khi lưu chủ đề!');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xl)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '24px', fontWeight: '800' }}>Quản Lý Chủ Đề Bài Viết</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Quản lý các chủ đề tin tức, khuyến mãi, bài viết giới thiệu mô hình</p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenAddModal}>
          <Plus size={16} />
          <span>Thêm chủ đề mới</span>
        </button>
      </div>

      {loading ? (
        <div style={{ color: 'var(--text-secondary)' }}>Đang tải chủ đề...</div>
      ) : (
        <div className="table-container glass-panel">
          <table className="admin-table">
            <thead>
              <tr>
                <th style={{ width: '80px' }}>Mã ID</th>
                <th>Tên chủ đề</th>
                <th>Slug</th>
                <th style={{ width: '120px' }}>Thứ tự sắp xếp</th>
                <th style={{ width: '150px' }}>Trạng thái</th>
                <th style={{ width: '150px', textAlign: 'right' }}>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {topics.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '24px' }}>
                    Chưa có chủ đề nào được tạo.
                  </td>
                </tr>
              ) : (
                topics.map((topic) => (
                  <tr key={topic.id}>
                    <td>#{topic.id}</td>
                    <td style={{ fontWeight: '600' }}>{topic.name}</td>
                    <td>{topic.slug}</td>
                    <td>{topic.sortOrder}</td>
                    <td>
                      <span className={`status-badge ${topic.status === 1 ? 'status-delivered' : 'status-cancelled'}`}>
                        {topic.status === 1 ? 'Hiển thị' : 'Ẩn'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        <button className="action-btn edit" onClick={() => handleOpenEditModal(topic)} title="Sửa">
                          <Edit2 size={14} />
                        </button>
                        <button className="action-btn delete" onClick={() => handleDelete(topic.id)} title="Xóa">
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

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel" style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h3>{currentTopic ? 'Chỉnh Sửa Chủ Đề' : 'Thêm Chủ Đề Mới'}</h3>
              <button className="close-btn" onClick={() => setShowModal(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '16px' }}>
              <div>
                <label className="form-label">Tên chủ đề</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={formData.name} 
                  onChange={handleNameChange} 
                  placeholder="Ví dụ: Tin tức Gundam"
                  required 
                />
              </div>

              <div>
                <label className="form-label">Slug</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={formData.slug} 
                  onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))} 
                  placeholder="slug-duong-dan"
                  required 
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label className="form-label">Thứ tự sắp xếp</label>
                  <input 
                    type="number" 
                    className="form-input" 
                    value={formData.sortOrder} 
                    onChange={(e) => setFormData(prev => ({ ...prev, sortOrder: parseInt(e.target.value) || 1 }))} 
                    required 
                  />
                </div>
                <div>
                  <label className="form-label">Trạng thái hiển thị</label>
                  <select 
                    className="form-input" 
                    value={formData.status} 
                    onChange={(e) => setFormData(prev => ({ ...prev, status: parseInt(e.target.value) }))}
                  >
                    <option value={1}>Hiển thị</option>
                    <option value={0}>Ẩn</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="form-label">Mô tả</label>
                <textarea 
                  className="form-input" 
                  value={formData.description} 
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))} 
                  placeholder="Nhập mô tả chủ đề..."
                  style={{ minHeight: '80px', resize: 'vertical' }}
                  required
                />
              </div>

              {formError && (
                <div style={{ color: 'var(--danger)', fontSize: '13px', fontWeight: '600' }}>
                  {formError}
                </div>
              )}

              <div className="modal-footer" style={{ marginTop: '8px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Hủy</button>
                <button type="submit" className="btn btn-primary">Lưu lại</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Topics;
