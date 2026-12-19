import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

const Layout = ({ user, onLogout }) => {
  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f3f4f6' }}>
      <Sidebar role={user?.role} permissions={user?.permissions} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Navbar
          companyName={user?.companyName}
          userName={user?.name}
          role={user?.role}
          onLogout={onLogout}
        />
        <main style={{ padding: '24px', flex: 1 }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;