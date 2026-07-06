import React, { useState, useEffect } from 'react';
import contactService from '../../services/contactService';
import { X, Mail, Phone, Calendar, User, MessageSquare } from 'lucide-react';

const Contacts = () => {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedContact, setSelectedContact] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [savingReply, setSavingReply] = useState(false);

  const loadContacts = async () => {
    setLoading(true);
    try {
      const res = await contactService.getAllContacts();
      // Sort contacts by date descending
      const sorted = (res.data?.data || []).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setContacts(sorted);
    } catch (err) {
      console.error('Failed to load contacts list', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContacts();
  }, []);

  const handleOpenDetail = (contact) => {
    setSelectedContact(contact);
    setReplyText(contact.replyId || '');
  };

  const handleSaveReply = async (e) => {
    e.preventDefault();
    if (!selectedContact) return;

    setSavingReply(true);
    try {
      const updatedData = {
        ...selectedContact,
        replyId: replyText
      };
      await contactService.updateContact(selectedContact.id, updatedData);
      setSelectedContact(updatedData);
      alert('Đã lưu nội dung phản hồi thư liên hệ!');
      loadContacts();
    } catch (err) {
      alert('Không thể lưu phản hồi: ' + (err.response?.data?.message || err.message));
    } finally {
      setSavingReply(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa thư liên hệ này?')) {
      try {
        await contactService.deleteContact(id);
        setSelectedContact(null);
        loadContacts();
      } catch (err) {
        alert(err.response?.data?.message || 'Không thể xóa thư liên hệ!');
      }
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xl)' }}>
      <div>
        <h2 style={{ fontSize: '24px', fontWeight: '800' }}>Hộp Thư Liên Hệ</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Xem ý kiến đóng góp, phản hồi và thắc mắc của khách hàng gửi từ website</p>
      </div>

      {loading ? (
        <div style={{ color: 'var(--text-secondary)' }}>Đang tải danh sách thư liên hệ...</div>
      ) : (
        <div className="table-container glass-panel">
          <table className="admin-table">
            <thead>
              <tr>
                <th style={{ width: '80px' }}>Mã ID</th>
                <th>Khách hàng</th>
                <th>Tiêu đề liên hệ</th>
                <th>Ngày gửi</th>
                <th>Trạng thái phản hồi</th>
                <th style={{ width: '150px', textAlign: 'right' }}>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {contacts.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '24px' }}>
                    Hộp thư trống. Chưa có liên hệ nào từ khách hàng.
                  </td>
                </tr>
              ) : (
                contacts.map((c) => (
                  <tr key={c.id}>
                    <td>#{c.id}</td>
                    <td>
                      <div style={{ fontWeight: '600', color: '#fff' }}>{c.name}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'flex', gap: '8px' }}>
                        <span>{c.email}</span>
                        <span>•</span>
                        <span>{c.phone}</span>
                      </div>
                    </td>
                    <td style={{ maxWidth: '250px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      <strong>{c.title}</strong>
                    </td>
                    <td>{new Date(c.createdAt).toLocaleDateString('vi-VN')}</td>
                    <td>
                      <span className={`status-badge ${c.replyId ? 'status-delivered' : 'status-pending'}`}>
                        {c.replyId ? 'Đã phản hồi' : 'Chưa phản hồi'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => handleOpenDetail(c)}>
                          Xem chi tiết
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

      {selectedContact && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel" style={{ maxWidth: '600px', width: '90%' }}>
            <div className="modal-header">
              <h3>Chi Tiết Thư Liên Hệ #{selectedContact.id}</h3>
              <button className="close-btn" onClick={() => setSelectedContact(null)}>
                <X size={18} />
              </button>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: '6px', border: '1px solid var(--glass-border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
                  <User size={14} style={{ color: 'var(--secondary)' }} />
                  <span>Khách hàng: <strong>{selectedContact.name}</strong></span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
                  <Calendar size={14} style={{ color: 'var(--secondary)' }} />
                  <span>Ngày gửi: {new Date(selectedContact.createdAt).toLocaleString('vi-VN')}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
                  <Mail size={14} style={{ color: 'var(--secondary)' }} />
                  <span>Email: {selectedContact.email}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
                  <Phone size={14} style={{ color: 'var(--secondary)' }} />
                  <span>SĐT: {selectedContact.phone}</span>
                </div>
              </div>

              <div>
                <h4 style={{ color: '#fff', fontSize: '14px', marginBottom: '4px' }}>Tiêu đề thư:</h4>
                <div style={{ fontSize: '15px', fontWeight: '700', color: 'var(--accent)' }}>{selectedContact.title}</div>
              </div>

              <div>
                <h4 style={{ color: '#fff', fontSize: '14px', marginBottom: '4px' }}>Nội dung khách gửi:</h4>
                <div style={{ background: 'rgba(255,255,255,0.04)', padding: '16px', borderRadius: '6px', fontSize: '14px', lineHeight: '1.6', whiteSpace: 'pre-line', borderLeft: '3px solid var(--primary)' }}>
                  {selectedContact.content}
                </div>
              </div>

              <hr style={{ border: 'none', borderTop: '1px solid var(--glass-border)' }} />

              <form onSubmit={handleSaveReply} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px', fontWeight: '700', color: '#fff' }}>
                  <MessageSquare size={14} style={{ color: 'var(--secondary)' }} />
                  <span>Phản hồi thư của khách hàng</span>
                </label>
                <textarea
                  className="form-input"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Nhập nội dung trả lời / ghi chú phản hồi thư liên hệ này..."
                  style={{ minHeight: '100px', resize: 'vertical' }}
                />
                
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
                  <button type="button" className="btn btn-danger" onClick={() => handleDelete(selectedContact.id)}>
                    Xóa thư liên hệ
                  </button>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button type="button" className="btn btn-secondary" onClick={() => setSelectedContact(null)}>Đóng</button>
                    <button type="submit" className="btn btn-primary" disabled={savingReply}>
                      {savingReply ? 'Đang lưu...' : 'Lưu phản hồi'}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Contacts;
