import React, { useContext, useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../../contexts/AuthContext';
import useCart from '../../hooks/useCart';
import { ShoppingCart, User, Search, LogOut, Package, Menu, X } from 'lucide-react';
import contactService from '../../services/contactService';

const Header = () => {
  const { user, logout } = useContext(AuthContext);
  const { getCartCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchVal, setSearchVal] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [hasUnreadReply, setHasUnreadReply] = useState(false);

  useEffect(() => {
    if (!user?.id) {
      setHasUnreadReply(false);
      return;
    }

    const checkUnreadReplies = async () => {
      try {
        const res = await contactService.getContactsByUserId(user.id);
        const contactsList = res.data?.data || [];
        const repliedContacts = contactsList.filter(c => c.replyId);
        
        const seenReplyIds = JSON.parse(localStorage.getItem('seen_reply_ids') || '[]');
        const hasUnread = repliedContacts.some(c => !seenReplyIds.includes(c.id));
        setHasUnreadReply(hasUnread);
      } catch (err) {
        console.error('Failed to check user unread replies', err);
      }
    };

    checkUnreadReplies();
  }, [user, location.pathname]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchVal.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchVal.trim())}`);
      setSearchVal('');
      setMobileMenuOpen(false);
    }
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header className="glass-card" style={{
      position: 'sticky',
      top: 0,
      zIndex: 100,
      borderRadius: '0 0 var(--radius-md) var(--radius-md)',
      borderTop: 'none',
      borderLeft: 'none',
      borderRight: 'none',
      padding: '0'
    }}>
      <div className="container" style={{
        display: 'flex',
        height: '75px',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'relative'
      }}>
        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            background: 'linear-gradient(135deg, var(--primary), var(--accent))',
            width: '38px',
            height: '38px',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: '900',
            fontSize: '18px',
            color: 'var(--text-primary)',
            textShadow: '0 0 10px rgba(255,255,255,0.3)',
            fontFamily: 'var(--font-family-title)'
          }}>
            H
          </div>
          <span style={{
            fontSize: '20px',
            fontWeight: '800',
            fontFamily: 'var(--font-family-title)',
            letterSpacing: '0.5px',
            background: 'linear-gradient(to right, #fff, var(--text-secondary))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            HUNGMH<span style={{ color: 'var(--secondary)', WebkitTextFillColor: 'initial' }}>SHOP</span>
          </span>
        </Link>

        {/* Navigation Links - Desktop */}
        <nav style={{ display: 'none', gap: '32px' }} className="desktop-nav">
          <Link to="/" style={{
            fontSize: '14px',
            fontWeight: '600',
            color: isActive('/') ? 'var(--secondary)' : 'var(--text-secondary)',
            borderBottom: isActive('/') ? '2px solid var(--secondary)' : '2px solid transparent',
            paddingBottom: '4px'
          }}>Trang chủ</Link>
          <Link to="/shop" style={{
            fontSize: '14px',
            fontWeight: '600',
            color: isActive('/shop') ? 'var(--secondary)' : 'var(--text-secondary)',
            borderBottom: isActive('/shop') ? '2px solid var(--secondary)' : '2px solid transparent',
            paddingBottom: '4px'
          }}>Cửa hàng</Link>
          <Link to="/blog" style={{
            fontSize: '14px',
            fontWeight: '600',
            color: isActive('/blog') ? 'var(--secondary)' : 'var(--text-secondary)',
            borderBottom: isActive('/blog') ? '2px solid var(--secondary)' : '2px solid transparent',
            paddingBottom: '4px'
          }}>Tin tức</Link>
          <Link to="/contact" style={{
            fontSize: '14px',
            fontWeight: '600',
            color: isActive('/contact') ? 'var(--secondary)' : 'var(--text-secondary)',
            borderBottom: isActive('/contact') ? '2px solid var(--secondary)' : '2px solid transparent',
            paddingBottom: '4px'
          }}>Liên hệ</Link>
        </nav>

        {/* Search & Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          {/* Search Box - Desktop */}
          <form onSubmit={handleSearchSubmit} style={{ display: 'none', position: 'relative' }} className="desktop-search">
            <input
              type="text"
              placeholder="Tìm mô hình..."
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              style={{
                padding: '8px 16px',
                paddingRight: '36px',
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid var(--glass-border)',
                borderRadius: '20px',
                color: '#fff',
                fontSize: '13px',
                width: '180px',
                outline: 'none',
                transition: 'all 0.3s'
              }}
              onFocus={(e) => {
                e.target.style.width = '240px';
                e.target.style.borderColor = 'var(--primary)';
              }}
              onBlur={(e) => {
                e.target.style.width = '180px';
                e.target.style.borderColor = 'var(--glass-border)';
              }}
            />
            <Search size={16} style={{
              position: 'absolute',
              right: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-secondary)',
              pointerEvents: 'none'
            }} />
          </form>

          {/* Cart Icon */}
          <Link to="/cart" style={{ position: 'relative', display: 'flex', padding: '6px' }}>
            <ShoppingCart size={22} style={{ color: 'var(--text-primary)' }} />
            {getCartCount() > 0 && (
              <span style={{
                position: 'absolute',
                top: '-2px',
                right: '-2px',
                background: 'linear-gradient(135deg, var(--accent), #ff54b0)',
                color: '#fff',
                fontSize: '10px',
                fontWeight: '800',
                width: '18px',
                height: '18px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 0 8px var(--accent-glow)'
              }}>
                {getCartCount()}
              </span>
            )}
          </Link>

          {/* User Auth Dropdown */}
          {user ? (
            <div style={{ position: 'relative' }}>
              <button 
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-primary)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px',
                  fontWeight: '600',
                  fontSize: '13px'
                }}
              >
                <div style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  background: 'var(--primary)',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: '700',
                  position: 'relative'
                }}>
                  {user.fullName ? user.fullName[0].toUpperCase() : 'U'}
                  
                  {hasUnreadReply && (
                    <div style={{
                      position: 'absolute',
                      top: '-1px',
                      right: '-1px',
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      background: 'var(--danger)',
                      border: '1.5px solid var(--bg-primary)',
                      boxShadow: '0 0 4px var(--danger)'
                    }} />
                  )}
                </div>
                <span className="desktop-username" style={{ display: 'none' }}>{user.fullName || user.username}</span>
              </button>

              {userDropdownOpen && (
                <div className="glass-card" style={{
                  position: 'absolute',
                  right: 0,
                  top: '40px',
                  width: '180px',
                  padding: '8px 0',
                  zIndex: 200,
                  display: 'flex',
                  flexDirection: 'column'
                }}>
                  <Link 
                    to="/profile" 
                    onClick={() => setUserDropdownOpen(false)}
                    style={{
                      padding: '10px 16px',
                      fontSize: '13px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      color: 'var(--text-secondary)'
                    }}
                    className="dropdown-item"
                  >
                    <User size={14} />
                    Tài khoản
                  </Link>
                  <Link 
                    to="/orders" 
                    onClick={() => setUserDropdownOpen(false)}
                    style={{
                      padding: '10px 16px',
                      fontSize: '13px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      color: 'var(--text-secondary)'
                    }}
                    className="dropdown-item"
                  >
                    <Package size={14} />
                    Đơn hàng
                  </Link>
                  <hr style={{ border: 'none', borderTop: '1px solid var(--glass-border)', margin: '4px 0' }} />
                  <button
                    onClick={() => {
                      logout();
                      setUserDropdownOpen(false);
                      navigate('/');
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: '10px 16px',
                      fontSize: '13px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      color: 'var(--danger)',
                      width: '100%',
                      textAlign: 'left',
                      cursor: 'pointer'
                    }}
                    className="dropdown-item"
                  >
                    <LogOut size={14} />
                    Đăng xuất
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '13px' }}>
              Đăng nhập
            </Link>
          )}

          {/* Mobile menu toggle */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-primary)',
              cursor: 'pointer',
              display: 'flex',
              padding: '6px'
            }}
            className="mobile-toggle"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Panel */}
      {mobileMenuOpen && (
        <div className="glass-card" style={{
          position: 'absolute',
          top: '76px',
          left: 0,
          right: 0,
          borderTop: 'none',
          borderLeft: 'none',
          borderRight: 'none',
          padding: '16px 24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
          zIndex: 99
        }}>
          {/* Mobile Search */}
          <form onSubmit={handleSearchSubmit} style={{ position: 'relative', width: '100%' }}>
            <input
              type="text"
              placeholder="Tìm mô hình..."
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              className="form-input"
              style={{ paddingRight: '40px', borderRadius: '20px' }}
            />
            <Search size={18} style={{
              position: 'absolute',
              right: '16px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-secondary)'
            }} />
          </form>

          <Link to="/" onClick={() => setMobileMenuOpen(false)} style={{
            fontSize: '15px',
            fontWeight: '600',
            color: isActive('/') ? 'var(--secondary)' : 'var(--text-secondary)',
            padding: '8px 0'
          }}>Trang chủ</Link>
          
          <Link to="/shop" onClick={() => setMobileMenuOpen(false)} style={{
            fontSize: '15px',
            fontWeight: '600',
            color: isActive('/shop') ? 'var(--secondary)' : 'var(--text-secondary)',
            padding: '8px 0'
          }}>Cửa hàng</Link>

          <Link to="/blog" onClick={() => setMobileMenuOpen(false)} style={{
            fontSize: '15px',
            fontWeight: '600',
            color: isActive('/blog') ? 'var(--secondary)' : 'var(--text-secondary)',
            padding: '8px 0'
          }}>Tin tức</Link>

          <Link to="/contact" onClick={() => setMobileMenuOpen(false)} style={{
            fontSize: '15px',
            fontWeight: '600',
            color: isActive('/contact') ? 'var(--secondary)' : 'var(--text-secondary)',
            padding: '8px 0'
          }}>Liên hệ</Link>

          {!user && (
            <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="btn btn-primary" style={{ width: '100%' }}>
              Đăng nhập / Đăng ký
            </Link>
          )}
        </div>
      )}

      {/* Adding custom responsive inline stylesheet to support navigation classes */}
      <style>{`
        @media (min-width: 769px) {
          .desktop-nav { display: flex !important; }
          .desktop-search { display: block !important; }
          .desktop-username { display: inline !important; }
          .mobile-toggle { display: none !important; }
        }
        .dropdown-item {
          transition: all 0.2s;
        }
        .dropdown-item:hover {
          background: rgba(255, 255, 255, 0.05);
          color: var(--text-primary) !important;
        }
      `}</style>
    </header>
  );
};

export default Header;
