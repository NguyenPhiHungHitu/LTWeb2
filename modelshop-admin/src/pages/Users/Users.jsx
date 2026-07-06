import React, { useState, useEffect } from 'react';
import userService from '../../services/userService';
import { Shield, ShieldAlert, Lock, Unlock } from 'lucide-react';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await userService.getAllUsers();
      setUsers(res.data?.data || []);
    } catch (err) {
      console.error('Failed to load users', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleToggleActive = async (userId) => {
    try {
      await userService.toggleUserActive(userId);
      loadUsers();
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể thay đổi trạng thái người dùng!');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xl)' }}>
      {/* Header title */}
      <div>
        <h2 style={{ fontSize: '24px', fontWeight: '800' }}>Quản Lý Người Dùng</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Danh sách tài khoản khách hàng và nhân viên phân quyền quản lý</p>
      </div>

      {/* Users Table */}
      {loading ? (
        <div style={{ color: 'var(--text-secondary)' }}>Đang tải danh sách người dùng...</div>
      ) : (
        <div className="table-container glass-panel">
          <table className="admin-table">
            <thead>
              <tr>
                <th style={{ width: '80px' }}>Mã ID</th>
                <th>Tên tài khoản</th>
                <th>Họ và tên</th>
                <th>Email liên hệ</th>
                <th>Số điện thoại</th>
                <th>Vai trò (Roles)</th>
                <th>Trạng thái</th>
                <th style={{ textAlign: 'center', width: '160px' }}>Thao tác khóa</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Chưa có tài khoản người dùng nào được đăng ký</td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id}>
                    <td style={{ color: 'var(--text-muted)', fontWeight: '600' }}>#{user.id}</td>
                    <td style={{ fontWeight: '600' }}>{user.username}</td>
                    <td>{user.fullName || 'Chưa cung cấp'}</td>
                    <td>{user.email}</td>
                    <td>{user.phone || 'Chưa cung cấp'}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                        {user.roles.map((r, idx) => (
                          <span key={idx} style={{
                            fontSize: '10px',
                            fontWeight: '600',
                            padding: '2px 6px',
                            borderRadius: '4px',
                            background: r.name === 'ROLE_ADMIN' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(6, 182, 212, 0.15)',
                            color: r.name === 'ROLE_ADMIN' ? 'var(--danger)' : 'var(--secondary)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '2px'
                          }}>
                            {r.name === 'ROLE_ADMIN' ? <ShieldAlert size={10} /> : <Shield size={10} />}
                            {r.name}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td>
                      <span style={{
                        fontSize: '11px',
                        fontWeight: '600',
                        color: user.active ? 'var(--success)' : 'var(--danger)'
                      }}>
                        {user.active ? 'Hoạt động' : 'Bị khóa'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                        {user.roles.some(r => r.name === 'ROLE_ADMIN') ? (
                          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Mặc định Admin</span>
                        ) : (
                          <button
                            onClick={() => handleToggleActive(user.id)}
                            className="btn"
                            style={{
                              padding: '6px 12px',
                              fontSize: '12px',
                              background: user.active ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                              border: user.active ? '1px solid rgba(239, 68, 68, 0.2)' : '1px solid rgba(16, 185, 129, 0.2)',
                              color: user.active ? 'var(--danger)' : 'var(--success)'
                            }}
                          >
                            {user.active ? (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <Lock size={12} />
                                <span>Khóa tài khoản</span>
                              </div>
                            ) : (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <Unlock size={12} />
                                <span>Kích hoạt</span>
                              </div>
                            )}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Users;
