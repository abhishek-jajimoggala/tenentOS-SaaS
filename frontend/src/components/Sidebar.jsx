import React from 'react';
import { NavLink } from 'react-router-dom';

const Sidebar = ({ role, permissions = [] }) => {
  const navItems = [
    {
      label: 'Admin Dashboard',
      path: '/admin/dashboard',
      allowed: role === 'Admin',
    },
    {
      label: 'Employee Management',
      path: '/admin/employees',
      allowed: role === 'Admin' || permissions.includes('VIEW_EMPLOYEES'),
    },
    {
      label: 'Invite Employee',
      path: '/admin/invite',
      allowed: role === 'Admin' || permissions.includes('INVITE_EMPLOYEE'),
    },
    {
      label: 'Roles & Permissions',
      path: '/admin/roles',
      allowed: role === 'Admin' || permissions.includes('MANAGE_ROLES'),
    },
    {
      label: 'My Dashboard',
      path: '/employee/dashboard',
      allowed: role !== 'Admin',
    },
  ];

  return (
    <aside style={styles.sidebar}>
      <div style={styles.brand}>TenantOS</div>
      <nav style={styles.navList}>
        {navItems
          .filter((item) => item.allowed)
          .map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              style={({ isActive }) => ({
                ...styles.link,
                backgroundColor: isActive ? '#2563eb' : 'transparent',
                color: isActive ? '#ffffff' : '#d1d5db',
              })}
            >
              {item.label}
            </NavLink>
          ))}
      </nav>
    </aside>
  );
};

const styles = {
  sidebar: {
    width: '240px',
    minHeight: '100vh',
    backgroundColor: '#1f2937',
    color: '#ffffff',
    padding: '20px 12px',
  },
  brand: {
    fontSize: '20px',
    fontWeight: 'bold',
    padding: '0 12px 20px',
    borderBottom: '1px solid #374151',
    marginBottom: '16px',
  },
  navList: { display: 'flex', flexDirection: 'column', gap: '8px' },
  link: {
    padding: '10px 12px',
    borderRadius: '6px',
    textDecoration: 'none',
    fontSize: '14px',
  },
};

export default Sidebar;