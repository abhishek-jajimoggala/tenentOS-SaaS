
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import '../css/AdminDashboard.css';
import '../css/AuthBackground.css';

const themes = {
  blue: { name: 'Blue', primary: '#2563eb', sidebar: '#172554', background: '#eff6ff' },
  red: { name: 'Red', primary: '#dc2626', sidebar: '#7f1d1d', background: '#fef2f2' },
  purple: { name: 'Purple', primary: '#9333ea', sidebar: '#581c87', background: '#faf5ff' },
  green: { name: 'Green', primary: '#16a34a', sidebar: '#14532d', background: '#f0fdf4' },
  orange: { name: 'Orange', primary: '#ea580c', sidebar: '#7c2d12', background: '#fff7ed' },
  teal: { name: 'Teal', primary: '#0d9488', sidebar: '#134e4a', background: '#f0fdfa' },
  dark: { name: 'Dark', primary: '#475569', sidebar: '#0f172a', background: '#e2e8f0' },
};

const menuItems = [
  { name: 'Dashboard', icon: '⌂' },
  { name: 'Employees', icon: '♙' },
  { name: 'Leave Requests', icon: '▣' },
  { name: 'Tasks', icon: '☑' },
  { name: 'Roles & Permissions', icon: '♢' },
  { name: 'Billing & Invoices', icon: '₹' },
  { name: 'Departments', icon: '▤' },
  { name: 'Projects', icon: '▥' },
  { name: 'Reports', icon: '▧' },
  { name: 'Settings', icon: '⚙' },
];

const AdminDashboard = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activePage, setActivePage] = useState('Dashboard');

  const [dashboardData, setDashboardData] = useState({
    companyName: '',
    tenantId: '',
    subdomain: '',
    admin: {},
    totalEmployees: 0,
    activeEmployees: 0,
    recentEmployees: [],
    theme: 'blue',
  });

  const [selectedTheme, setSelectedTheme] = useState('blue');
  const [savingTheme, setSavingTheme] = useState(false);
  const [themeMessage, setThemeMessage] = useState('');

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await api.get('/admin/dashboard');

        if (response.data) {
          setDashboardData(prev => ({
            ...prev,
            ...response.data,
          }));

          setSelectedTheme(response.data.theme || 'blue');
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
          err.message ||
          'Unable to load dashboard data.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const currentTheme = themes[selectedTheme] || themes.blue;

  const handleSaveTheme = async () => {
    try {
      setSavingTheme(true);
      setThemeMessage('');

      const token = localStorage.getItem('adminToken');

      const response = await api.put(
        '/tenants/theme',
        { theme: selectedTheme },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'x-tenant-subdomain': dashboardData.subdomain,
          },
        }
      );

      if (response.data.success) {
        setDashboardData(prev => ({
          ...prev,
          theme: selectedTheme,
        }));

        setThemeMessage('Company theme updated successfully!');
      }
    } catch (err) {
      setThemeMessage(
        err.response?.data?.message ||
        'Unable to update company theme.'
      );
    } finally {
      setSavingTheme(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('admin');
    navigate('/admin-login');
  };

  const renderThemeSettings = () => (
    <section className="admin-panel">
      <h2>Company Theme Settings</h2>
      <p>Select a theme for your company's dashboard.</p>

      <div className="admin-theme-grid">
        {Object.keys(themes).map(themeKey => (
          <button
            key={themeKey}
            className={`admin-theme-option ${
              selectedTheme === themeKey ? 'selected' : ''
            }`}
            onClick={() => {
              setSelectedTheme(themeKey);
              setThemeMessage('');
            }}
          >
            <span
              className="admin-theme-circle"
              style={{ background: themes[themeKey].primary }}
            />
            {themes[themeKey].name}
          </button>
        ))}
      </div>

      <button
        className="admin-primary-btn"
        onClick={handleSaveTheme}
        disabled={savingTheme}
      >
        {savingTheme ? 'Saving...' : 'Save Theme'}
      </button>

      {themeMessage && (
        <p className={
          themeMessage.includes('successfully')
            ? 'admin-success'
            : 'admin-error'
        }>
          {themeMessage}
        </p>
      )}
    </section>
  );

  const renderDashboard = () => (
    <>
      <section className="admin-company-card">
        <h2>{dashboardData.companyName || 'Company Details'}</h2>
        <p>Tenant ID: <strong>{dashboardData.tenantId || 'N/A'}</strong></p>
        <p>Subdomain: <strong>{dashboardData.subdomain || 'N/A'}</strong></p>
      </section>

      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <span>Total Employees</span>
          <h2>{dashboardData.totalEmployees}</h2>
        </div>

        <div className="admin-stat-card">
          <span>Active Employees</span>
          <h2 className="green-text">{dashboardData.activeEmployees}</h2>
        </div>

        <div className="admin-stat-card">
          <span>Inactive / Pending</span>
          <h2 className="orange-text">
            {Math.max(
              0,
              dashboardData.totalEmployees - dashboardData.activeEmployees
            )}
          </h2>
        </div>
      </div>

      <section className="admin-panel">
        <div className="admin-panel-header">
          <h2>Recent Employees</h2>
          <button
            className="admin-outline-btn"
            onClick={() => setActivePage('Employees')}
          >
            View Employees
          </button>
        </div>

        {dashboardData.recentEmployees.length === 0 ? (
          <p>No employees registered yet.</p>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Employee ID</th>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {dashboardData.recentEmployees.map((emp, index) => (
                  <tr key={emp.employeeId || index}>
                    <td>{emp.employeeId || 'Not Generated'}</td>
                    <td>{emp.name || emp.fullName || 'N/A'}</td>
                    <td>{emp.role || 'Worker'}</td>
                    <td>
                      <span className="admin-status">
                        {emp.status || 'N/A'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );

  const renderEmployees = () => (
    <section className="admin-panel">
      <h2>Employees</h2>
      <p>Employee overview from the dashboard API.</p>
      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <span>Total Employees</span>
          <h2>{dashboardData.totalEmployees}</h2>
        </div>
        <div className="admin-stat-card">
          <span>Active Employees</span>
          <h2 className="green-text">{dashboardData.activeEmployees}</h2>
        </div>
      </div>
      <p>Detailed employee management can be connected to your employee APIs.</p>
    </section>
  );

  const renderPlaceholder = () => (
    <section className="admin-panel admin-placeholder">
      <div className="admin-placeholder-icon">▤</div>
      <h2>{activePage}</h2>
      <p>
        This module is ready for UI integration.
        Backend functionality and API connection will be added next.
      </p>
    </section>
  );

  return (
    <div
      className="admin-layout"
      style={{
        '--admin-primary': currentTheme.primary,
        '--admin-sidebar': currentTheme.sidebar,
        '--admin-background': currentTheme.background,
      }}
    >
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="admin-brand-icon">T</div>
          <div>
            <h2>TenantOS</h2>
            <span>Company Workspace</span>
          </div>
        </div>

        <p className="admin-sidebar-label">ADMIN PANEL</p>

        <nav className="admin-menu">
          {menuItems.map(item => (
            <button
              key={item.name}
              className={`admin-menu-item ${
                activePage === item.name ? 'active' : ''
              }`}
              onClick={() => setActivePage(item.name)}
            >
              <span className="admin-menu-icon">{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-sidebar-user">
            <div className="admin-avatar">
              {(dashboardData.admin?.fullName || 'A').charAt(0).toUpperCase()}
            </div>
            <div>
              <strong>
                {dashboardData.admin?.fullName || 'Company Admin'}
              </strong>
              <span>Administrator</span>
            </div>
          </div>

          <button className="admin-logout-btn" onClick={handleLogout}>
            ⇥ Logout
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <h1>{activePage}</h1>
            <p>
              {dashboardData.companyName || 'Manage your company workspace'}
            </p>
          </div>

          <div className="admin-topbar-profile">
            <div className="admin-avatar">
              {(dashboardData.admin?.fullName || 'A').charAt(0).toUpperCase()}
            </div>
            <div>
              <strong>
                {dashboardData.admin?.fullName || 'Company Admin'}
              </strong>
              <span>Company Administrator</span>
            </div>
          </div>
        </header>

        {loading && <p className="admin-loading">Loading dashboard data...</p>}

        {error && <div className="admin-error-box">{error}</div>}

        {!loading && !error && (
          <div className="admin-content">
            {activePage === 'Dashboard' && renderDashboard()}
            {activePage === 'Employees' && renderEmployees()}
            {activePage === 'Settings' && renderThemeSettings()}

            {!['Dashboard', 'Employees', 'Settings'].includes(activePage) &&
              renderPlaceholder()}
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
