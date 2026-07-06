import React, { createContext, useState, useEffect } from 'react';
import api from '../configs/axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      if (token) {
        try {
          const res = await api.get('/users/me');
          if (res.data?.success) {
            setUser(res.data.data);
          } else {
            logout();
          }
        } catch (err) {
          console.error('Failed to fetch user profile', err);
          logout();
        }
      }
      setLoading(false);
    };

    fetchProfile();
  }, [token]);

  const login = async (username, password) => {
    try {
      const res = await api.post('/auth/login', { username, password });
      if (res.data?.success) {
        const { token: jwtToken, ...userData } = res.data.data;
        localStorage.setItem('token', jwtToken);
        setToken(jwtToken);
        setUser(userData);
        return { success: true };
      } else {
        return { success: false, message: res.data?.message || 'Đăng nhập không thành công' };
      }
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Tên đăng nhập hoặc mật khẩu không đúng!'
      };
    }
  };

  const register = async (registerData) => {
    try {
      const res = await api.post('/auth/register', registerData);
      if (res.data?.success) {
        return { success: true };
      } else {
        return { success: false, message: res.data?.message || 'Đăng ký thất bại!' };
      }
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Đăng ký thất bại, tài khoản hoặc email đã tồn tại!'
      };
    }
  };

  const updateProfile = async (newDetails) => {
    try {
      const res = await api.put('/users/me', newDetails);
      if (res.data?.success) {
        setUser(res.data.data);
        return { success: true };
      }
      return { success: false, message: res.data?.message || 'Không thể cập nhật thông tin!' };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Cập nhật thất bại!'
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, updateProfile, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
