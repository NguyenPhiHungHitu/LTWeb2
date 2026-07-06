import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';
import Topbar from '../components/layout/Topbar';

const AdminLayout = () => {
  return (
    <div style={{ minHeight: '100vh', display: 'flex' }}>
      {/* Sidebar navigation */}
      <Sidebar />

      {/* Main content frame */}
      <div style={{
        flex: 1,
        paddingLeft: 'var(--sidebar-width)',
        display: 'flex',
        flexDirection: 'column'
      }}>
        {/* Header Topbar */}
        <Topbar />

        {/* Dynamic page context */}
        <main style={{
          flex: 1,
          paddingTop: 'var(--topbar-height)',
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          background: 'transparent'
        }}>
          <div style={{
            flex: 1,
            padding: 'var(--spacing-xl)',
            maxWidth: '1600px',
            width: '100%',
            margin: '0 auto'
          }}>
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
