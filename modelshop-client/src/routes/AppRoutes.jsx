import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Home from '../pages/Home/Home';
import Shop from '../pages/Shop/Shop';
import ProductDetail from '../pages/ProductDetail/ProductDetail';
import Cart from '../pages/Cart/Cart';
import Checkout from '../pages/Checkout/Checkout';
import Profile from '../pages/Profile/Profile';
import Orders from '../pages/Orders/Orders';
import Auth from '../pages/Auth/Auth';
import NotFound from '../pages/NotFound/NotFound';
import PrivateRoute from './PrivateRoute';
import Blog from '../pages/Blog/Blog';
import PostDetail from '../pages/Blog/PostDetail';
import Contact from '../pages/Contact/Contact';
import UserContacts from '../pages/Profile/UserContacts';

import MainLayout from '../layouts/MainLayout';
import AuthLayout from '../layouts/AuthLayout';
import ProfileLayout from '../layouts/ProfileLayout';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Main Layout Pages */}
      <Route path="/" element={<MainLayout><Home /></MainLayout>} />
      <Route path="/shop" element={<MainLayout><Shop /></MainLayout>} />
      <Route path="/product/:id" element={<MainLayout><ProductDetail /></MainLayout>} />
      <Route path="/cart" element={<MainLayout><Cart /></MainLayout>} />
      <Route path="/blog" element={<MainLayout><Blog /></MainLayout>} />
      <Route path="/blog/:slug" element={<MainLayout><PostDetail /></MainLayout>} />
      <Route path="/contact" element={<MainLayout><Contact /></MainLayout>} />

      {/* Protected Checkout Page */}
      <Route path="/checkout" element={
        <PrivateRoute>
          <MainLayout>
            <Checkout />
          </MainLayout>
        </PrivateRoute>
      } />

      {/* Protected Profile & Orders Layout Pages */}
      <Route path="/profile" element={
        <PrivateRoute>
          <ProfileLayout>
            <Profile />
          </ProfileLayout>
        </PrivateRoute>
      } />
      
      <Route path="/orders" element={
        <PrivateRoute>
          <ProfileLayout>
            <Orders />
          </ProfileLayout>
        </PrivateRoute>
      } />

      <Route path="/profile/contacts" element={
        <PrivateRoute>
          <ProfileLayout>
            <UserContacts />
          </ProfileLayout>
        </PrivateRoute>
      } />

      {/* Auth Layout Pages */}
      <Route path="/login" element={<AuthLayout><Auth isLogin={true} /></AuthLayout>} />
      <Route path="/register" element={<AuthLayout><Auth isLogin={false} /></AuthLayout>} />

      {/* Fallback Pages */}
      <Route path="/404" element={<MainLayout><NotFound /></MainLayout>} />
      <Route path="*" element={<Navigate to="/404" replace />} />
    </Routes>
  );
};

export default AppRoutes;
