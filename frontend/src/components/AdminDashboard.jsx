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
    totalEmployees: 0,
    activeEmployees: 0,
    pendingInvitations: 0,
    recentEmployees: [],
  });

  useEffect(() => {
    const fetchAdminDashboard = async () => {
      try {
        setLoading(true);
        setError('');
        // Backend endpoint for Admin Dashboard summary
        const response = await api.get('/admin/dashboard');
        if (response.data) {
          setDashboardData((prev) => ({
            ...prev,
            ...response.data,
          }));
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
            'Unable to load dashboard data from server right now.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAdminDashboard();
  }, []);

  return (
    <div>
      {/* Company Header Info */}
      <div style={styles.companyCard}>
        <div>
          <h1 style={styles.heading}>
            {dashboardData.companyName || 'Company Admin Dashboard'}
          </h1>
          <p style={styles.subText}>
            Tenant ID: <strong>{dashboardData.tenantId || 'N/A'}</strong> | Subdomain:{' '}
            <strong>{dashboardData.subdomain || window.location.hostname}</strong>
          </p>
        </div>
      </div>

      {/* Loading & Error Alerts */}
      {loading && <p style={styles.infoMsg}>Loading company overview...</p>}
      {error && <p style={styles.errorMsg}>{error}</p>}

      {/* Summary Cards */}
      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <span style={styles.statLabel}>Total Employees</span>
          <h2 style={styles.statValue}>{dashboardData.totalEmployees}</h2>
        </div>
        <div style={styles.statCard}>
          <span style={styles.statLabel}>Active Employees</span>
          <h2 style={{ ...styles.statValue, color: '#16a34a' }}>
            {dashboardData.activeEmployees}
          </h2>
        </div>
        <div style={styles.statCard}>
          <span style={styles.statLabel}>Pending Invitations</span>
          <h2 style={{ ...styles.statValue, color: '#d97706' }}>
            {dashboardData.pendingInvitations}
          </h2>
        </div>
      </div>

      {/* Quick Actions */}
      <div style={styles.sectionCard}>
        <h3 style={styles.sectionTitle}>Quick Actions</h3>
        <div style={styles.actionsRow}>
          <button
            style={styles.primaryBtn}
            onClick={() => navigate('/admin/invite')}
          >
            + Invite New Employee
          </button>
          <button
            style={styles.secondaryBtn}
            onClick={() => navigate('/admin/employees')}
          >
            Manage Employees
          </button>
          <button
            style={styles.secondaryBtn}
            onClick={() => navigate('/admin/roles')}
          >
            Roles & Permissions
          </button>
        </div>
      </div>

      {/* Employee Overview */}
      <div style={styles.sectionCard}>
        <h3 style={styles.sectionTitle}>Employee Overview</h3>
        {dashboardData.recentEmployees.length === 0 ? (
          <p style={styles.subText}>
            No employees to display yet. Use "Invite New Employee" to onboard your team.
          </p>
        ) : (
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
              {dashboardData.recentEmployees.map((emp) => (
                <tr key={emp.employeeId || emp._id}>
                  <td style={styles.td}>{emp.employeeId}</td>
                  <td style={styles.td}>{emp.name}</td>
                  <td style={styles.td}>{emp.role || 'Worker'}</td>
                  <td style={styles.td}>{emp.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

const styles = {
  companyCard: {
    backgroundColor: '#ffffff',
    padding: '20px',
    borderRadius: '8px',
    marginBottom: '20px',
    border: '1px solid #e5e7eb',
  },
  heading: { margin: '0 0 6px 0', fontSize: '22px', color: '#111827' },
  subText: { margin: 0, fontSize: '14px', color: '#6b7280' },
  infoMsg: { color: '#2563eb', fontSize: '14px', marginBottom: '12px' },
  errorMsg: {
    backgroundColor: '#fef2f2',
    color: '#b91c1c',
    padding: '10px 14px',
    borderRadius: '6px',
    fontSize: '14px',
    marginBottom: '16px',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '16px',
    marginBottom: '20px',
  },
  statCard: {
    backgroundColor: '#ffffff',
    padding: '20px',
    borderRadius: '8px',
    border: '1px solid #e5e7eb',
  },
  statLabel: { fontSize: '14px', color: '#6b7280' },
  statValue: { margin: '8px 0 0 0', fontSize: '28px', color: '#111827' },
  sectionCard: {
    backgroundColor: '#ffffff',
    padding: '20px',
    borderRadius: '8px',
    border: '1px solid #e5e7eb',
    marginBottom: '20px',
  },
  sectionTitle: { margin: '0 0 14px 0', fontSize: '16px', color: '#111827' },
  actionsRow: { display: 'flex', flexWrap: 'wrap', gap: '12px' },
  primaryBtn: {
    padding: '10px 16px',
    backgroundColor: '#2563eb',
    color: '#ffffff',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: '500',
  },
  secondaryBtn: {
    padding: '10px 16px',
    backgroundColor: '#f3f4f6',
    color: '#1f2937',
    border: '1px solid #d1d5db',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: '500',
  },
  table: { width: '100%', borderCollapse: 'collapse', textAlign: 'left' },
  th: {
    padding: '10px',
    borderBottom: '1px solid #e5e7eb',
    fontSize: '13px',
    color: '#6b7280',
  },
  td: { padding: '10px', borderBottom: '1px solid #f3f4f6', fontSize: '14px' },
};

export default AdminDashboard;