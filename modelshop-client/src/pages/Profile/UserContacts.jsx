import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../contexts/AuthContext';
import contactService from '../../services/contactService';
import { Mail, MessageSquare, Clock, CheckCircle, HelpCircle } from 'lucide-react';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const UserContacts = () => {
  const { user } = useContext(AuthContext);
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadMyContacts = async () => {
      if (!user?.id) return;
      setLoading(true);
      setError('');
      try {
        const res = await contactService.getContactsByUserId(user.id);
        const sorted = (res.data?.data || []).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setContacts(sorted);
        
        // Mark all replied contacts as seen
        const repliedIds = (res.data?.data || []).filter(c => c.replyId).map(c => c.id);
        localStorage.setItem('seen_reply_ids', JSON.stringify(repliedIds));
      } catch (err) {
        console.error('Failed to load user contacts history', err);
        setError('Không thể tải lịch sử liên hệ. Vui lòng thử lại sau.');
      } finally {
        setLoading(false);
      }
    };

    loadMyContacts();
  }, [user]);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="glass-card" style={{ padding: '24px', borderRadius: 'var(--radius-md)' }}>
      <h3 style={{ fontSize: '20px', fontWeight: '800', color: '#fff', marginBottom: '8px' }}>
        Lịch sử góp ý & Liên hệ
      </h3>
      <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '24px' }}>
        Theo dõi trạng thái phản hồi và trả lời của Ban quản trị đối với các thư liên hệ bạn đã gửi.
      </p>

      {error && (
        <div style={{ color: 'var(--danger)', fontSize: '14px', marginBottom: '16px', fontWeight: '600' }}>
          {error}
        </div>
      )}

      {contacts.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
          <Mail size={32} style={{ color: 'var(--text-muted)' }} />
          <span>Bạn chưa gửi thư liên hệ hay góp ý nào.</span>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {contacts.map((contact) => (
            <div key={contact.id} className="glass-card" style={{
              padding: '20px',
              border: '1px solid var(--glass-border)',
              borderRadius: '8px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              background: 'rgba(255, 255, 255, 0.01)'
            }}>
              {/* Header metadata */}
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', fontSize: '12px' }}>
                <div style={{ display: 'flex', gap: '16px', color: 'var(--text-secondary)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Clock size={12} />
                    {new Date(contact.createdAt).toLocaleString('vi-VN')}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Mail size={12} />
                    Thư #{contact.id}
                  </span>
                </div>
                <div>
                  <span className={`status-badge ${contact.replyId ? 'status-delivered' : 'status-pending'}`} style={{ fontSize: '11px', padding: '2px 8px' }}>
                    {contact.replyId ? 'Đã phản hồi' : 'Đang xử lý'}
                  </span>
                </div>
              </div>

              {/* Title & Sent message */}
              <div>
                <h4 style={{ color: '#fff', fontSize: '15px', fontWeight: '700', marginBottom: '6px' }}>
                  {contact.title}
                </h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '13px', lineHeight: '1.6', whiteSpace: 'pre-line', background: 'rgba(0,0,0,0.1)', padding: '12px', borderRadius: '6px' }}>
                  {contact.content}
                </p>
              </div>

              {/* Admin reply block */}
              {contact.replyId ? (
                <div style={{
                  background: 'rgba(0, 245, 212, 0.03)',
                  border: '1px solid rgba(0, 245, 212, 0.1)',
                  borderRadius: '6px',
                  padding: '16px',
                  marginTop: '4px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: '700', color: 'var(--secondary)' }}>
                    <CheckCircle size={14} />
                    <span>Phản hồi từ HungMHShop:</span>
                  </div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '13px', lineHeight: '1.6', margin: 0, whiteSpace: 'pre-line' }}>
                    {contact.replyId}
                  </p>
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                  <HelpCircle size={12} />
                  <span>Chúng tôi đang xem xét thư của bạn và phản hồi sớm nhất có thể.</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserContacts;
