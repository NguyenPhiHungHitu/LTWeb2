import React, { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../../contexts/AuthContext';
import contactService from '../../services/contactService';
import { Mail, Phone, MapPin, Send, HelpCircle } from 'lucide-react';

const Contact = () => {
  const { user } = useContext(AuthContext);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    title: '',
    content: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  // Auto-fill logged-in user details
  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        name: user.fullName || user.username || '',
        email: user.email || ''
      }));
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.phone || !formData.title || !formData.content) {
      setError('Vui lòng nhập đầy đủ tất cả các trường thông tin!');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const payload = {
        ...formData,
        userId: user ? user.id : null,
        replyId: null
      };

      const res = await contactService.createContact(payload);
      if (res.data?.success || res.status === 200) {
        setSuccess(true);
        setFormData({ name: '', email: '', phone: '', title: '', content: '' });
      } else {
        setError(res.data?.message || 'Không thể gửi phản hồi lúc này.');
      }
    } catch (err) {
      console.error('Failed to submit contact', err);
      setError('Có lỗi xảy ra khi kết nối server. Vui lòng thử lại sau.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
      {/* Hero Header */}
      <div className="glass-card" style={{
        padding: '48px 24px',
        textAlign: 'center',
        background: 'linear-gradient(135deg, rgba(0, 245, 212, 0.1), rgba(157, 78, 221, 0.05))',
        borderRadius: 'var(--radius-md)'
      }}>
        <h1 style={{ fontSize: '36px', fontWeight: '800', color: '#fff', marginBottom: '12px', fontFamily: 'var(--font-family-title)' }}>
          LIÊN HỆ VỚI CHÚNG TÔI
        </h1>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto', fontSize: '15px', lineHeight: '1.6' }}>
          Bạn gặp khó khăn khi mua hàng? Bạn muốn đóng góp ý kiến hoặc phản hồi dịch vụ? Đừng ngần ngại để lại lời nhắn, chúng tôi sẽ hỗ trợ nhanh nhất.
        </p>
      </div>

      <div style={{ display: 'flex', gap: '32px', flexWrap: 'wrap' }} className="contact-container">
        
        {/* Left Side: Contact Information Cards */}
        <div style={{ flex: '1', minWidth: '280px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="glass-card" style={{ padding: '24px', borderRadius: 'var(--radius-md)', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <h3 style={{ fontSize: '20px', fontWeight: '800', color: '#fff', borderBottom: '1px solid var(--glass-border)', paddingBottom: '12px' }}>
              Thông Tin Liên Hệ
            </h3>

            <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
              <div style={{ background: 'rgba(0, 245, 212, 0.1)', padding: '10px', borderRadius: '8px', color: 'var(--secondary)' }}>
                <Phone size={20} />
              </div>
              <div>
                <h4 style={{ color: '#fff', fontSize: '14px', fontWeight: '700', marginBottom: '4px' }}>Đường dây nóng</h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>1900 1234 (Hỗ trợ từ 8:00 - 22:00 hằng ngày)</p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
              <div style={{ background: 'rgba(139, 92, 246, 0.1)', padding: '10px', borderRadius: '8px', color: 'var(--primary)' }}>
                <Mail size={20} />
              </div>
              <div>
                <h4 style={{ color: '#fff', fontSize: '14px', fontWeight: '700', marginBottom: '4px' }}>Hòm thư điện tử</h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>hungnguyen.290405@gmail.com</p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
              <div style={{ background: 'rgba(0, 245, 212, 0.1)', padding: '10px', borderRadius: '8px', color: 'var(--secondary)' }}>
                <MapPin size={20} />
              </div>
              <div>
                <h4 style={{ color: '#fff', fontSize: '14px', fontWeight: '700', marginBottom: '4px' }}>Địa chỉ cửa hàng</h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '13px', lineHeight: '1.5' }}>
                  14 đường số 8, Tăng Nhơn Phú B, Thủ Đức, TP. Hồ Chí Minh
                </p>
              </div>
            </div>
          </div>

          {/* Additional Help brief Card */}
          <div className="glass-card" style={{ padding: '24px', borderRadius: 'var(--radius-md)', background: 'linear-gradient(135deg, rgba(255,255,255,0.01), rgba(157, 78, 221, 0.03))' }}>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '12px' }}>
              <HelpCircle style={{ color: 'var(--secondary)' }} size={18} />
              <h4 style={{ color: '#fff', fontSize: '16px', fontWeight: '800' }}>Câu hỏi thường gặp?</h4>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '13px', lineHeight: '1.6' }}>
              Bạn có thể tham khảo chính sách đổi trả hoặc hỗ trợ vận chuyển ở chân trang trước khi gửi thư phản hồi nhé!
            </p>
          </div>
        </div>

        {/* Right Side: Contact Submission Form */}
        <div style={{ flex: '1.5', minWidth: '320px' }}>
          <div className="glass-card" style={{ padding: '32px', borderRadius: 'var(--radius-md)' }}>
            <h3 style={{ fontSize: '22px', fontWeight: '800', color: '#fff', marginBottom: '24px' }}>
              Gửi Ý Kiến Phản Hồi
            </h3>

            {success ? (
              <div style={{
                textAlign: 'center',
                padding: '32px 16px',
                background: 'rgba(16, 185, 129, 0.08)',
                border: '1px solid rgba(16, 185, 129, 0.2)',
                borderRadius: '8px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px'
              }}>
                <span style={{ fontSize: '48px' }}>🎉</span>
                <h4 style={{ color: 'var(--success)', fontWeight: '800', fontSize: '18px' }}>Gửi thành công!</h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: '1.6' }}>
                  Cảm ơn phản hồi quý báu của bạn. Đội ngũ CSKH HungMHShop sẽ kiểm tra và phản hồi lại bạn qua Email trong vòng 24h tới.
                </p>
                <button className="btn btn-primary" style={{ alignSelf: 'center', marginTop: '8px' }} onClick={() => setSuccess(false)}>
                  Gửi thư khác
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', flexWrap: 'wrap' }} className="form-row">
                  <div>
                    <label className="form-label">Họ tên của bạn</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className="form-input"
                      placeholder="Nguyễn Văn A"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="form-label">Số điện thoại</label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className="form-input"
                      placeholder="0987xxxxxx"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="form-label">Hòm thư Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="name@example.com"
                    required
                  />
                </div>

                <div>
                  <label className="form-label">Tiêu đề thư liên hệ</label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="Ví dụ: Góp ý về chính sách đóng gói sản phẩm"
                    required
                  />
                </div>

                <div>
                  <label className="form-label">Nội dung chi tiết</label>
                  <textarea
                    name="content"
                    value={formData.content}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="Vui lòng mô tả chi tiết thắc mắc hoặc ý kiến đóng góp của bạn tại đây..."
                    style={{ minHeight: '140px', resize: 'vertical' }}
                    required
                  />
                </div>

                {error && (
                  <div style={{ color: 'var(--danger)', fontSize: '13px', fontWeight: '700' }}>
                    {error}
                  </div>
                )}

                <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start', padding: '12px 32px', gap: '10px' }} disabled={loading}>
                  <Send size={16} />
                  <span>{loading ? 'Đang gửi...' : 'GỬI ĐÓNG GÓP'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .contact-container {
            flex-direction: column-reverse !important;
          }
          .form-row {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Contact;
