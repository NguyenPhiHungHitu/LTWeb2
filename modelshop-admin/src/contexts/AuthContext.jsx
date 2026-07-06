import React, { createContext, useState, useEffect } from 'react';
import api from '../configs/axios';
import { API_ENDPOINTS, ROLES } from '../configs/constants';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedToken = localStorage.getItem('hungmhshop_token');
    const savedUser = localStorage.getItem('hungmhshop_user');

    if (savedToken && savedUser) {
      setToken(savedToken);
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        localStorage.clear();
      }
    }
    setLoading(false);
  }, []);

  const login = async (username, password) => {
    try {
      const response = await api.post(API_ENDPOINTS.LOGIN, { username, password });
      
      if (response.data.success) {
        const payload = response.data.data;
        
        // Ensure user is admin
        if (!payload.roles.includes(ROLES.ADMIN)) {
          throw new Error('Bạn không có quyền truy cập trang quản trị!');
        }

        const userObj = {
          id: payload.id,
          username: payload.username,
          email: payload.email,
          roles: payload.roles,
        };

        setUser(userObj);
        setToken(payload.token);
        
        localStorage.setItem('hungmhshop_token', payload.token);
        localStorage.setItem('hungmhshop_user', JSON.stringify(userObj));
        
        return { success: true };
      }
      return { success: false, message: response.data.message || 'Đăng nhập thất bại!' };
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Lỗi hệ thống khi đăng nhập!';
      return { success: false, message };
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('hungmhshop_token');
    localStorage.removeItem('hungmhshop_user');
  };

  const isAuthenticated = !!token;
  const isAdmin = user?.roles?.includes(ROLES.ADMIN) || false;

  const value = {
    user,
    token,
    loading,
    login,
    logout,
    isAuthenticated,
    isAdmin,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
