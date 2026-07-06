import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import PrivateRoute from './PrivateRoute';
import AdminLayout from '../layouts/AdminLayout';
import AuthLayout from '../layouts/AuthLayout';
import Login from '../pages/Auth/Login';
import Dashboard from '../pages/Dashboard/Dashboard';
import Products from '../pages/Products/Products';
import Categories from '../pages/Categories/Categories';
import Brands from '../pages/Brands/Brands';
import Orders from '../pages/Orders/Orders';
import Users from '../pages/Users/Users';
import Promos from '../pages/Promos/Promos';
import Banners from '../pages/Banners/Banners';
import Topics from '../pages/Topics/Topics';
import Posts from '../pages/Posts/Posts';
import Contacts from '../pages/Contacts/Contacts';
import Warehouse from '../pages/Warehouse/Warehouse';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Auth routes */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
      </Route>

      {/* Admin Protected routes */}
      <Route element={<PrivateRoute />}>
        <Route element={<AdminLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/products" element={<Products />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/brands" element={<Brands />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/users" element={<Users />} />
          <Route path="/promos" element={<Promos />} />
          <Route path="/banners" element={<Banners />} />
          <Route path="/topics" element={<Topics />} />
          <Route path="/posts" element={<Posts />} />
          <Route path="/contacts" element={<Contacts />} />
          <Route path="/warehouse" element={<Warehouse />} />
        </Route>
      </Route>

      {/* Catch-all redirect */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;
