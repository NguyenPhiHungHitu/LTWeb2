import React, { useState, useEffect } from 'react';
import postService from '../../services/postService';
import topicService from '../../services/topicService';
import useAuth from '../../hooks/useAuth';
import { Plus, Edit2, Trash2, X, Search } from 'lucide-react';

const Posts = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [currentPost, setCurrentPost] = useState(null);
  
  // Search, Filter & Pagination states
  const [search, setSearch] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    topicId: '',
    detail: '',
    image: '',
    type: 'news',
    description: '',
    status: 1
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
      const res = await postService.uploadImage(uploadData);
      if (res.data.success) {
        const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080';
        setFormData(prev => ({ ...prev, image: baseUrl + res.data.data }));
      } else {
        setFormError(res.data.message || 'Không thể upload ảnh!');
      }
    } catch (err) {
      setFormError(err.response?.data?.message || 'Có lỗi xảy ra khi upload file!');
    } finally {
      setUploading(false);
    }
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [postsRes, topicsRes] = await Promise.all([
        postService.getAllPosts(),
        topicService.getAllTopics()
      ]);
      setPosts(postsRes.data?.data || []);
      const topicsList = topicsRes.data?.data || [];
      setTopics(topicsList);
      
      // Pre-select first topic by default if adding
      if (topicsList.length > 0) {
        setFormData(prev => ({ ...prev, topicId: topicsList[0].slug }));
      }
    } catch (err) {
      console.error('Failed to load posts/topics data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenAddModal = () => {
    setCurrentPost(null);
    setFormData({
      title: '',
      slug: '',
      topicId: topics.length > 0 ? topics[0].slug : '',
      detail: '',
      image: '',
      type: 'news',
      description: '',
      status: 1
    });
    setFormError('');
    setShowModal(true);
  };

  const handleOpenEditModal = (post) => {
    setCurrentPost(post);
    setFormData({
      title: post.title,
      slug: post.slug,
      topicId: post.topicId,
      detail: post.detail || '',
      image: post.image || '',
      type: post.type || 'news',
      description: post.description || '',
      status: post.status || 1
    });
    setFormError('');
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa bài viết này?')) {
      try {
        await postService.deletePost(id);
        loadData();
      } catch (err) {
        alert(err.response?.data?.message || 'Không thể xóa bài viết này!');
      }
    }
  };

  const handleTitleChange = (e) => {
    const val = e.target.value;
    const slugVal = val.toLowerCase()
      .replace(/[^a-z0-9 -]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
    setFormData(prev => ({ ...prev, title: val, slug: slugVal }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.slug || !formData.topicId) {
      setFormError('Tiêu đề, Slug và Chủ đề bài viết là bắt buộc!');
      return;
    }
    if (!formData.image) {
      setFormError('Vui lòng tải ảnh đại diện cho bài viết!');
      return;
    }

    try {
      const payload = {
        ...formData,
        createdBy: currentPost ? currentPost.createdBy : (user?.id || 1),
        updatedBy: user?.id || 1
      };

      if (currentPost) {
        await postService.updatePost(currentPost.id, payload);
      } else {
        await postService.createPost(payload);
      }
      setShowModal(false);
      loadData();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Có lỗi xảy ra khi lưu bài viết!');
    }
  };

  const filteredPosts = posts.filter(post => {
    const matchesSearch = search.trim() === '' || 
      post.title.toLowerCase().includes(search.toLowerCase()) ||
      post.slug.toLowerCase().includes(search.toLowerCase()) ||
      (post.description && post.description.toLowerCase().includes(search.toLowerCase()));

    const matchesTopic = selectedTopic === '' || post.topicId === selectedTopic;

    return matchesSearch && matchesTopic;
  });

  const pageSize = 5;
  const totalItems = filteredPosts.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);
  const paginatedPosts = filteredPosts.slice(startIndex, startIndex + pageSize);

  // Reset page to 1 when search or topic changes
  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedTopic]);

  // Adjust page if current page exceeds total pages
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  const getTopicName = (slug) => {
    const found = topics.find(t => t.slug === slug);
    return found ? found.name : slug;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xl)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '24px', fontWeight: '800' }}>Quản Lý Bài Viết / Tin Tức</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Đăng tải các tin tức Gundam, bài viết đánh giá mô hình, thông báo khuyến mãi</p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenAddModal}>
          <Plus size={16} />
          <span>Thêm bài viết mới</span>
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
            placeholder="Tìm kiếm theo tiêu đề hoặc slug..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Dropdown Filter for Topics */}
        <div style={{ display: 'flex', gap: 'var(--spacing-md)', flexWrap: 'wrap' }}>
          <select
            className="form-input"
            style={{ width: '200px' }}
            value={selectedTopic}
            onChange={(e) => setSelectedTopic(e.target.value)}
          >
            <option value="">-- Tất cả chủ đề --</option>
            {topics.map(t => <option key={t.id} value={t.slug}>{t.name}</option>)}
          </select>
        </div>
      </div>

      {loading ? (
        <div style={{ color: 'var(--text-secondary)' }}>Đang tải bài viết...</div>
      ) : (
        <>
          <div className="table-container glass-panel">
            <table className="admin-table">
              <thead>
                <tr>
                  <th style={{ width: '80px' }}>Ảnh bìa</th>
                  <th>Tiêu đề bài viết</th>
                  <th>Chủ đề</th>
                  <th>Phân loại</th>
                  <th>Trạng thái</th>
                  <th style={{ width: '120px', textAlign: 'right' }}>Hành động</th>
                </tr>
              </thead>
              <tbody>
                {filteredPosts.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '24px' }}>
                      {posts.length === 0 ? 'Chưa có bài viết nào được tạo.' : 'Không tìm thấy bài viết nào phù hợp.'}
                    </td>
                  </tr>
                ) : (
                  paginatedPosts.map((post) => (
                    <tr key={post.id}>
                      <td>
                        <img 
                          src={post.image || 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 50 50"><rect width="50" height="50" fill="%231e293b"/></svg>'} 
                          alt={post.title} 
                          style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '4px' }}
                        />
                      </td>
                      <td>
                        <div style={{ fontWeight: '600', color: '#fff' }}>{post.title}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>/{post.slug}</div>
                      </td>
                      <td>
                        <span className="badge" style={{ background: 'rgba(139, 92, 246, 0.1)', color: 'var(--primary)' }}>
                          {getTopicName(post.topicId)}
                        </span>
                      </td>
                      <td>
                        <span style={{ textTransform: 'capitalize', fontSize: '13px' }}>{post.type}</span>
                      </td>
                      <td>
                        <span className={`status-badge ${post.status === 1 ? 'status-delivered' : 'status-cancelled'}`}>
                          {post.status === 1 ? 'Hiển thị' : 'Ẩn'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                          <button className="action-btn edit" onClick={() => handleOpenEditModal(post)} title="Sửa">
                            <Edit2 size={14} />
                          </button>
                          <button className="action-btn delete" onClick={() => handleDelete(post.id)} title="Xóa">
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
                Hiển thị <span style={{ color: 'var(--text-primary)', fontWeight: '600' }}>{startIndex + 1}-{endIndex}</span> trong tổng số <span style={{ color: 'var(--text-primary)', fontWeight: '600' }}>{totalItems}</span> bài viết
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
      )}

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel" style={{ maxWidth: '700px', width: '90%', maxHeight: '90vh', overflowY: 'auto' }}>
            <div className="modal-header">
              <h3>{currentPost ? 'Chỉnh Sửa Bài Viết' : 'Thêm Bài Viết Mới'}</h3>
              <button className="close-btn" onClick={() => setShowModal(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label className="form-label">Tiêu đề bài viết</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={formData.title} 
                    onChange={handleTitleChange} 
                    placeholder="Ví dụ: Đánh giá Gundam Aerial"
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
                    placeholder="danh-gia-gundam-aerial"
                    required 
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
                <div>
                  <label className="form-label">Chủ đề bài viết</label>
                  <select 
                    className="form-input" 
                    value={formData.topicId} 
                    onChange={(e) => setFormData(prev => ({ ...prev, topicId: e.target.value }))}
                    required
                  >
                    {topics.length === 0 ? (
                      <option value="">-- Chưa có chủ đề --</option>
                    ) : (
                      topics.map(t => (
                        <option key={t.id} value={t.slug}>{t.name}</option>
                      ))
                    )}
                  </select>
                </div>
                
                <div>
                  <label className="form-label">Phân loại (Type)</label>
                  <select 
                    className="form-input" 
                    value={formData.type} 
                    onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value }))}
                  >
                    <option value="news">Tin tức</option>
                    <option value="review">Đánh giá mô hình</option>
                    <option value="notice">Thông báo</option>
                  </select>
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

              <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label className="form-label">Ảnh đại diện bài viết</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  {formData.image && (
                    <img 
                      src={formData.image} 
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
                      id="post-image-upload"
                      disabled={uploading}
                    />
                    <label 
                      htmlFor="post-image-upload" 
                      className="btn btn-secondary"
                      style={{ display: 'inline-flex', cursor: 'pointer', margin: 0 }}
                    >
                      {uploading ? 'Đang tải ảnh lên...' : 'Chọn ảnh từ laptop'}
                    </label>
                    {formData.image && (
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '6px', wordBreak: 'break-all' }}>
                        Đường dẫn: {formData.image}
                      </div>
                    )}
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
                      Chấp nhận các định dạng PNG, JPG, JPEG.
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="form-label">Mô tả ngắn</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={formData.description} 
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))} 
                  placeholder="Tóm tắt ngắn gọn nội dung bài viết..."
                  required 
                />
              </div>

              <div>
                <label className="form-label">Chi tiết nội dung bài viết</label>
                <textarea 
                  className="form-input" 
                  value={formData.detail} 
                  onChange={(e) => setFormData(prev => ({ ...prev, detail: e.target.value }))} 
                  placeholder="Nhập nội dung chi tiết bài viết (Hỗ trợ định dạng văn bản)..."
                  style={{ minHeight: '180px', resize: 'vertical' }}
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
                <button type="submit" className="btn btn-primary">Lưu bài viết</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Posts;
