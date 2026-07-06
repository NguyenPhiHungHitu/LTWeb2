import React from 'react';
import { NavLink } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { 
  LayoutDashboard, 
  Package, 
  FolderTree, 
  Award, 
  ShoppingCart, 
  Users, 
  LogOut,
  Tag,
  Image,
  BookOpen,
  Newspaper,
  Mail,
  Warehouse
} from 'lucide-react';

const Sidebar = () => {
  const { logout } = useAuth();

  const menuItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Mô hình', path: '/products', icon: Package },
    { name: 'Nhập kho', path: '/warehouse', icon: Warehouse },
    { name: 'Danh mục', path: '/categories', icon: FolderTree },
    { name: 'Hãng sản xuất', path: '/brands', icon: Award },
    { name: 'Chủ đề bài viết', path: '/topics', icon: BookOpen },
    { name: 'Bài viết', path: '/posts', icon: Newspaper },
    { name: 'Đơn hàng', path: '/orders', icon: ShoppingCart },
    { name: 'Ý kiến liên hệ', path: '/contacts', icon: Mail },
    { name: 'Người dùng', path: '/users', icon: Users },
    { name: 'Khuyến mãi', path: '/promos', icon: Tag },
    { name: 'Quản lý Banner', path: '/banners', icon: Image },
  ];

  return (
    <aside style={{
      width: 'var(--sidebar-width)',
      height: '100vh',
      position: 'fixed',
      top: 0,
      left: 0,
      background: 'var(--bg-secondary)',
      borderRight: '1px solid var(--glass-border)',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 100
    }}>
      {/* Logo Area */}
      <div style={{
        height: 'var(--topbar-height)',
        display: 'flex',
        alignItems: 'center',
        padding: '0 var(--spacing-lg)',
        borderBottom: '1px solid var(--glass-border)'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--spacing-sm)'
        }}>
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: 'var(--radius-sm)',
            background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
            boxShadow: '0 0 10px var(--primary-glow)'
          }} />
          <span style={{
            fontSize: '18px',
            fontWeight: '800',
            background: 'linear-gradient(135deg, #ffffff, #94a3b8)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: '0.5px'
          }}>HungMHShop Admin</span>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav style={{
        flex: 1,
        padding: 'var(--spacing-lg) var(--spacing-md)',
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
        overflowY: 'auto'
      }}>
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--spacing-md)',
                padding: '12px var(--spacing-md)',
                borderRadius: 'var(--radius-sm)',
                color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                background: isActive ? 'rgba(139, 92, 246, 0.15)' : 'transparent',
                border: '1px solid',
                borderColor: isActive ? 'rgba(139, 92, 246, 0.3)' : 'transparent',
                fontWeight: isActive ? '600' : '500',
                transition: 'all var(--transition-fast)'
              })}
            >
              <Icon size={18} style={{ color: 'inherit' }} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Logout Action */}
      <div style={{
        padding: 'var(--spacing-md)',
        borderTop: '1px solid var(--glass-border)'
      }}>
        <button
          onClick={logout}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--spacing-md)',
            padding: '12px var(--spacing-md)',
            borderRadius: 'var(--radius-sm)',
            color: 'var(--danger)',
            background: 'rgba(239, 68, 68, 0.05)',
            border: '1px solid rgba(239, 68, 68, 0.15)',
            cursor: 'pointer',
            fontWeight: '600',
            transition: 'all var(--transition-fast)'
          }}
        >
          <LogOut size={18} />
          <span>Đăng xuất</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
