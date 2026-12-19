
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const AdminDashboard = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [dashboardData, setDashboardData] = useState({
    companyName: '',
    tenantId: '',
    subdomain: '',
    admin: {},
    totalEmployees: 0,
    activeEmployees: 0,
    recentEmployees: [],
  });

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await api.get('/admin/dashboard');

        console.log('DASHBOARD API RESPONSE:', response.data);

        if (response.data) {
          setDashboardData(prev => ({
            ...prev,
            ...response.data,
          }));
        }

      } catch (err) {
        console.error('DASHBOARD API ERROR:', err);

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

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('admin');
    navigate('/admin-login');
  };

  return (
    <div style={styles.page}>

      {/* Sidebar */}
      <aside style={styles.sidebar}>
        <h2 style={styles.logo}>TenantOS</h2>
        <p style={styles.sidebarText}>ADMIN PANEL</p>

        <div style={styles.activeMenu}>Dashboard</div>

        <div
          style={styles.menu}
          onClick={() => navigate('/admin/employees')}
        >
          Employees
        </div>

        <div
          style={styles.menu}
          onClick={() => navigate('/admin/roles')}
        >
          Roles & Permissions
        </div>

        <button style={styles.logoutBtn} onClick={handleLogout}>
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <main style={styles.main}>

        <header style={styles.header}>
          <div>
            <h1 style={styles.heading}>Dashboard Overview</h1>
            <p style={styles.subText}>
              Manage your company and employees
            </p>
          </div>

          <div style={styles.adminInfo}>
            <strong>
              {dashboardData.admin?.fullName || 'Company Admin'}
            </strong>
            <span>Administrator</span>
          </div>
        </header>

        {loading && (
          <p style={styles.info}>Loading dashboard data...</p>
        )}

        {error && (
          <div style={styles.error}>
            {error}
          </div>
        )}

        {!loading && !error && (
          <>
            {/* Company Details */}
            <section style={styles.companyCard}>
              <h2>
                {dashboardData.companyName || 'Company Details'}
              </h2>

              <p>
                Tenant ID: <strong>{dashboardData.tenantId || 'N/A'}</strong>
              </p>

              <p>
                Subdomain: <strong>{dashboardData.subdomain || 'N/A'}</strong>
              </p>
            </section>

            {/* Statistics */}
            <section style={styles.statsGrid}>

              <div style={styles.statCard}>
                <p>Total Employees</p>
                <h2>{dashboardData.totalEmployees}</h2>
              </div>

              <div style={styles.statCard}>
                <p>Active Employees</p>
                <h2 style={{ color: '#16a34a' }}>
                  {dashboardData.activeEmployees}
                </h2>
              </div>

              <div style={styles.statCard}>
                <p>Inactive / Pending</p>
                <h2 style={{ color: '#d97706' }}>
                  {Math.max(
                    0,
                    dashboardData.totalEmployees -
                    dashboardData.activeEmployees
                  )}
                </h2>
              </div>

            </section>

            {/* Recent Employees */}
            <section style={styles.section}>
              <h2 style={styles.sectionTitle}>Recent Employees</h2>

              {dashboardData.recentEmployees.length === 0 ? (
                <p style={styles.subText}>
                  No employees registered yet.
                </p>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={styles.table}>
                    <thead>
                      <tr>
                        <th style={styles.th}>Employee ID</th>
                        <th style={styles.th}>Name</th>
                        <th style={styles.th}>Role</th>
                        <th style={styles.th}>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {dashboardData.recentEmployees.map((emp, index) => (
                        <tr key={emp.employeeId || index}>
                          <td style={styles.td}>
                            {emp.employeeId || 'Not Generated'}
                          </td>

                          <td style={styles.td}>
                            {emp.name || 'N/A'}
                          </td>

                          <td style={styles.td}>
                            {emp.role || 'Worker'}
                          </td>

                          <td style={styles.td}>
                            {emp.status || 'N/A'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}

      </main>
    </div>
  );
};

const styles = {
  page: {
    display: 'flex',
    minHeight: '100vh',
    background: '#f4f6fb',
    fontFamily: 'Arial, sans-serif',
    color: '#1f2937',
  },

  sidebar: {
    width: '230px',
    background: '#172554',
    color: 'white',
    padding: '25px 18px',
    display: 'flex',
    flexDirection: 'column',
    flexShrink: 0,
  },

  logo: {
    fontSize: '25px',
    margin: '0 0 35px',
  },

  sidebarText: {
    fontSize: '11px',
    color: '#94a3b8',
    letterSpacing: '2px',
  },

  activeMenu: {
    background: '#2563eb',
    padding: '13px',
    borderRadius: '7px',
    marginTop: '12px',
  },

  menu: {
    padding: '13px',
    cursor: 'pointer',
    marginTop: '8px',
    borderRadius: '7px',
  },

  logoutBtn: {
    marginTop: 'auto',
    padding: '12px',
    border: '1px solid #64748b',
    borderRadius: '7px',
    background: 'transparent',
    color: 'white',
    cursor: 'pointer',
  },

  main: {
    flex: 1,
    padding: '30px',
    minWidth: 0,
  },

  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '15px',
    marginBottom: '25px',
    flexWrap: 'wrap',
  },

  heading: {
    margin: 0,
    fontSize: '27px',
  },

  subText: {
    color: '#64748b',
    fontSize: '14px',
  },

  adminInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '5px',
    fontSize: '14px',
  },

  companyCard: {
    background: 'white',
    padding: '22px',
    borderRadius: '12px',
    border: '1px solid #e5e7eb',
    marginBottom: '22px',
  },

  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
    gap: '18px',
    marginBottom: '25px',
  },

  statCard: {
    background: 'white',
    padding: '22px',
    borderRadius: '12px',
    border: '1px solid #e5e7eb',
  },

  section: {
    background: 'white',
    padding: '22px',
    borderRadius: '12px',
    border: '1px solid #e5e7eb',
  },

  sectionTitle: {
    fontSize: '19px',
    marginTop: 0,
  },

  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left',
  },

  th: {
    padding: '13px',
    background: '#f8fafc',
    fontSize: '13px',
  },

  td: {
    padding: '13px',
    borderBottom: '1px solid #e5e7eb',
    fontSize: '14px',
  },

  info: {
    color: '#2563eb',
  },

  error: {
    color: '#dc2626',
    background: '#fee2e2',
    padding: '12px',
    borderRadius: '7px',
  },
};

export default AdminDashboard;
