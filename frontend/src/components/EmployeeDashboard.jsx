import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api'; // Apni services folder ki file ka naam check kar lena

const EmployeeDashboard = () => {
  const navigate = useNavigate();

  const [employeeData, setEmployeeData] = useState({
    name: '',
    employeeId: '',
    email: '',
    companyName: '',
    role: 'Worker',
    status: 'Active',
    permissions: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchEmployeeDashboard = async () => {
      try {
        setLoading(true);
        setError('');
        const response = await api.get('/employee/dashboard');
        setEmployeeData(response.data);
      } catch (err) {
        setError(
          err.response?.data?.message || 'Failed to load employee dashboard.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchEmployeeDashboard();
  }, []);

  if (loading) {
    return <div style={{ padding: '24px' }}>Loading Employee Dashboard...</div>;
  }

  if (error) {
    return <div style={styles.errorBox}>{error}</div>;
  }

  return (
    <div style={styles.container}>
      {/* Company & Welcome Header */}
      <div style={styles.card}>
        <h2 style={{ margin: '0 0 8px 0' }}>Welcome, {employeeData.name || 'Employee'}</h2>
        <p style={{ margin: 0, color: '#4b5563' }}>
          Company: <strong>{employeeData.companyName || 'N/A'}</strong>
        </p>
      </div>

      {/* Basic Profile Information */}
      <div style={styles.card}>
        <h3 style={{ marginTop: 0 }}>Profile Information</h3>
        <p><strong>Employee ID:</strong> {employeeData.employeeId || 'N/A'}</p>
        <p><strong>Email:</strong> {employeeData.email || 'N/A'}</p>
        <p><strong>Assigned Role:</strong> {employeeData.role || 'Worker'}</p>
        <p><strong>Status:</strong> {employeeData.status || 'Active'}</p>
      </div>

      {/* Permission-Based Available Features */}
      <div style={styles.card}>
        <h3 style={{ marginTop: 0 }}>Available Features</h3>
        {employeeData.permissions && employeeData.permissions.length > 0 ? (
          <div style={styles.buttonGroup}>
            {employeeData.permissions.includes('VIEW_EMPLOYEES') && (
              <button onClick={() => navigate('/employees')} style={styles.primaryBtn}>
                View Company Directory
              </button>
            )}
            {employeeData.permissions.includes('INVITE_EMPLOYEES') && (
              <button onClick={() => navigate('/admin/invite')} style={styles.primaryBtn}>
                Invite New Employee
              </button>
            )}
            {employeeData.permissions.includes('MANAGE_ROLES') && (
              <button onClick={() => navigate('/admin/roles')} style={styles.primaryBtn}>
                Manage Roles
              </button>
            )}
          </div>
        ) : (
          <p style={{ color: '#6b7280', margin: 0 }}>
            Standard employee access enabled. No extra administrative permissions assigned.
          </p>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: { padding: '24px', maxWidth: '900px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '16px' },
  card: { padding: '20px', border: '1px solid #e5e7eb', borderRadius: '8px', backgroundColor: '#ffffff' },
  buttonGroup: { display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '12px' },
  primaryBtn: { padding: '8px 16px', backgroundColor: '#2563eb', color: '#ffffff', border: 'none', borderRadius: '6px', cursor: 'pointer' },
  errorBox: { margin: '24px', padding: '12px', backgroundColor: '#fee2e2', color: '#991b1b', borderRadius: '6px' },
};

export default EmployeeDashboard;