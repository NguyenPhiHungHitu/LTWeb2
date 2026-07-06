import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import postService from '../../services/postService';
import { Calendar, User, BookOpen, ArrowRight } from 'lucide-react';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const Blog = () => {
  const [posts, setPosts] = useState([]);
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTopic, setSelectedTopic] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [postsRes, topicsRes] = await Promise.all([
          postService.getAllPosts(),
          postService.getAllTopics()
        ]);
        setPosts(postsRes.data?.data || []);
        setTopics(topicsRes.data?.data || []);
      } catch (err) {
        console.error('Failed to load blog data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Sort by newest first and filter visible posts
  const visiblePosts = [...posts]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .filter(p => p.status === 1);

  const filteredPosts = selectedTopic === 'all' 
    ? visiblePosts 
    : visiblePosts.filter(p => p.topicId === selectedTopic);

  const pageSize = 5;
  const totalItems = filteredPosts.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);
  const paginatedPosts = filteredPosts.slice(startIndex, startIndex + pageSize);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedTopic]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  if (loading) return <LoadingSpinner fullPage />;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      {/* Hero Banner */}
      <div className="glass-card" style={{
        padding: '48px 24px',
        textAlign: 'center',
        background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.1), rgba(0, 245, 212, 0.05))',
        borderRadius: 'var(--radius-md)'
      }}>
        <h1 style={{ fontSize: '36px', fontWeight: '800', color: '#fff', marginBottom: '12px', fontFamily: 'var(--font-family-title)' }}>
          TIN TỨC & ĐÁNH GIÁ MÔ HÌNH
        </h1>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto', fontSize: '15px', lineHeight: '1.6' }}>
          Cập nhật thông tin mới nhất về Gunpla, mô hình anime chính hãng, sự kiện và các mẹo lắp ráp, bảo quản mô hình đỉnh cao.
        </p>
      </div>

      {/* Filter Topics */}
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
        <button 
          onClick={() => setSelectedTopic('all')}
          className={`btn ${selectedTopic === 'all' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ padding: '8px 16px', fontSize: '13px', borderRadius: '20px' }}
        >
          Tất cả bài viết
        </button>
        {topics.map(t => (
          <button
            key={t.id}
            onClick={() => setSelectedTopic(t.slug)}
            className={`btn ${selectedTopic === t.slug ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '8px 16px', fontSize: '13px', borderRadius: '20px' }}
          >
            {t.name}
          </button>
        ))}
      </div>

      {/* Grid of Posts */}
      {filteredPosts.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '64px 0', color: 'var(--text-secondary)' }}>
          Chưa có bài viết nào thuộc chủ đề này.
        </div>
      ) : (
        <>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: '24px'
          }}>
            {paginatedPosts.map(post => (
              <article key={post.id} className="glass-card" style={{
                display: 'flex',
                flexDirection: 'column',
                borderRadius: 'var(--radius-md)',
                overflow: 'hidden',
                transition: 'transform 0.3s, box-shadow 0.3s',
                border: '1px solid var(--glass-border)',
                height: '100%'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = '0 10px 30px rgba(0, 245, 212, 0.1)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}>
                {/* Feature Image */}
                <Link to={`/blog/${post.slug}`} style={{ display: 'block', width: '100%', height: '200px', overflow: 'hidden', position: 'relative' }}>
                  <img 
                    src={post.image || 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200" viewBox="0 0 300 200"><rect width="300" height="200" fill="%231e293b"/></svg>'} 
                    alt={post.title} 
                    style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s' }}
                    onMouseOver={(e) => e.target.style.transform = 'scale(1.05)'}
                    onMouseOut={(e) => e.target.style.transform = 'scale(1)'}
                  />
                  <span style={{
                    position: 'absolute',
                    top: '12px',
                    left: '12px',
                    background: 'var(--secondary)',
                    color: 'var(--bg-primary)',
                    fontSize: '11px',
                    fontWeight: '800',
                    padding: '4px 8px',
                    borderRadius: '4px',
                    textTransform: 'uppercase'
                  }}>
                    {post.type}
                  </span>
                </Link>

                {/* Content Body */}
                <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px', flex: '1' }}>
                  <div style={{ display: 'flex', gap: '16px', fontSize: '12px', color: 'var(--text-secondary)' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Calendar size={12} />
                      {new Date(post.createdAt).toLocaleDateString('vi-VN')}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <BookOpen size={12} />
                      {post.topicId.replace(/-/g, ' ')}
                    </span>
                  </div>

                  <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#fff', lineHeight: '1.4' }}>
                    <Link to={`/blog/${post.slug}`} style={{ color: 'inherit' }} onMouseOver={(e) => e.target.style.color = 'var(--secondary)'} onMouseOut={(e) => e.target.style.color = 'inherit'}>
                      {post.title}
                    </Link>
                  </h3>

                  <p style={{ color: 'var(--text-secondary)', fontSize: '13px', lineHeight: '1.6', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {post.description}
                  </p>

                  {/* Read More Link */}
                  <div style={{ marginTop: 'auto', paddingTop: '12px' }}>
                    <Link to={`/blog/${post.slug}`} style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '13px',
                      fontWeight: '700',
                      color: 'var(--secondary)'
                    }} onMouseOver={(e) => e.target.style.gap = '10px'} onMouseOut={(e) => e.target.style.gap = '6px'}>
                      <span>Xem chi tiết</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="glass-card" style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              padding: '16px 24px',
              marginTop: '16px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--glass-border)'
            }}>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <button
                  className="btn btn-secondary"
                  style={{
                    padding: '8px 16px',
                    fontSize: '13px',
                    borderRadius: '20px',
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
                      padding: '8px 16px',
                      fontSize: '13px',
                      borderRadius: '50%',
                      width: '36px',
                      height: '36px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      minWidth: '36px'
                    }}
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </button>
                ))}

                <button
                  className="btn btn-secondary"
                  style={{
                    padding: '8px 16px',
                    fontSize: '13px',
                    borderRadius: '20px',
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
    </div>
  );
};

export default Blog;
