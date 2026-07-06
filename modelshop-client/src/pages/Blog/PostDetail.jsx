import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import postService from '../../services/postService';
import { Calendar, BookOpen, ArrowLeft, User } from 'lucide-react';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Breadcrumb from '../../components/layout/Breadcrumb';

const PostDetail = () => {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadPost = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await postService.getPostBySlug(slug);
        if (res.data?.success) {
          const loadedPost = res.data.data;
          if (loadedPost && loadedPost.status === 1) {
            setPost(loadedPost);
          } else {
            setError('Bài viết này đã bị ẩn bởi quản trị viên.');
          }
        } else {
          setError(res.data?.message || 'Không thể lấy thông tin bài viết.');
        }
      } catch (err) {
        console.error('Failed to load post detail', err);
        setError('Bài viết không tồn tại hoặc hệ thống đang bảo trì.');
      } finally {
        setLoading(false);
      }
    };
    loadPost();
  }, [slug]);

  if (loading) return <LoadingSpinner fullPage />;

  if (error || !post) {
    return (
      <div style={{ textAlign: 'center', padding: '64px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
        <p style={{ color: 'var(--danger)', fontWeight: '700' }}>{error || 'Không tìm thấy bài viết!'}</p>
        <Link to="/blog" className="btn btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
          <ArrowLeft size={16} />
          <span>Quay lại trang tin tức</span>
        </Link>
      </div>
    );
  }

  return (
    <div>
      <Breadcrumb items={[
        { label: 'Tin tức', path: '/blog' },
        { label: post.title, path: `/blog/${post.slug}` }
      ]} />

      <div style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* Back navigation */}
        <Link to="/blog" style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          fontSize: '14px',
          color: 'var(--text-secondary)'
        }} onMouseOver={(e) => e.target.style.color = '#fff'} onMouseOut={(e) => e.target.style.color = 'var(--text-secondary)'}>
          <ArrowLeft size={16} />
          <span>Quay lại tin tức</span>
        </Link>

        {/* Title */}
        <h1 style={{ fontSize: '32px', fontWeight: '900', color: '#fff', lineHeight: '1.3', fontFamily: 'var(--font-family-title)' }}>
          {post.title}
        </h1>

        {/* Post Metadata */}
        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', fontSize: '13px', color: 'var(--text-secondary)', borderBottom: '1px solid var(--glass-border)', paddingBottom: '16px' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Calendar size={14} style={{ color: 'var(--secondary)' }} />
            {new Date(post.createdAt).toLocaleDateString('vi-VN')}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <BookOpen size={14} style={{ color: 'var(--secondary)' }} />
            Chủ đề: {post.topicId.replace(/-/g, ' ')}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <User size={14} style={{ color: 'var(--secondary)' }} />
            Tác giả: Biên tập viên #{post.createdBy}
          </span>
        </div>

        {/* Featured Image */}
        <div style={{ width: '100%', height: '400px', borderRadius: 'var(--radius-md)', overflow: 'hidden', border: '1px solid var(--glass-border)' }}>
          <img 
            src={post.image || 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="400" viewBox="0 0 800 400"><rect width="800" height="400" fill="%231e293b"/></svg>'} 
            alt={post.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>

        {/* Brief Intro */}
        <blockquote style={{
          padding: '16px 20px',
          background: 'rgba(255,255,255,0.02)',
          borderLeft: '4px solid var(--secondary)',
          borderRadius: '0 8px 8px 0',
          fontSize: '15px',
          fontWeight: '600',
          lineHeight: '1.6',
          color: 'var(--text-secondary)',
          margin: 0
        }}>
          {post.description}
        </blockquote>

        {/* Detailed Content */}
        <div style={{
          fontSize: '16px',
          color: 'var(--text-secondary)',
          lineHeight: '1.8',
          whiteSpace: 'pre-line',
          paddingTop: '8px'
        }} className="post-content">
          {post.detail}
        </div>
      </div>
    </div>
  );
};

export default PostDetail;
