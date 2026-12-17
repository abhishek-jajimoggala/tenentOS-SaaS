import React from 'react';

const Navbar = ({ companyName, userName, role, onLogout }) => {
  return (
    <header style={styles.navbar}>
      <div>
        <h2 style={styles.companyTitle}>{companyName || 'TenantOS Company'}</h2>
      </div>
      <div style={styles.userSection}>
        <span style={styles.userInfo}>
          {userName || 'User'} ({role || 'Member'})
        </span>
        <button onClick={onLogout} style={styles.logoutBtn}>
          Logout
        </button>
      </div>
    </header>
  );
};

const styles = {
  navbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '14px 24px',
    backgroundColor: '#ffffff',
    borderBottom: '1px solid #e5e7eb',
  },
  companyTitle: { margin: 0, fontSize: '18px', color: '#111827' },
  userSection: { display: 'flex', alignItems: 'center', gap: '16px' },
  userInfo: { fontSize: '14px', color: '#4b5563', fontWeight: '500' },
  logoutBtn: {
    padding: '6px 14px',
    backgroundColor: '#ef4444',
    color: '#ffffff',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
  },
};

export default Navbar;