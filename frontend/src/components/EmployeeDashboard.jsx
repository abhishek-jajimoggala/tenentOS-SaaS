
import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../services/api';

function EmployeeDashboard() {
  const navigate = useNavigate();
  const location = useLocation();

  const [employeeData, setEmployeeData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const tenant =
    location.state?.tenant ||
    JSON.parse(localStorage.getItem('tenant') || 'null');

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const token = localStorage.getItem('employeeToken');

        if (!token) {
          throw new Error('Employee token not found. Please login.');
        }

        if (!tenant?.subdomain) {
          throw new Error('Company information not found. Please login again.');
        }

        const response = await api.get('/employees/dashboard-test', {
          headers: {
            Authorization: `Bearer ${token}`,
            'x-tenant-subdomain': tenant.subdomain
          }
        });

        setEmployeeData(response.data);

      } catch (err) {
        setError(
          err.response?.data?.message ||
          err.message ||
          'Failed to load dashboard'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('employeeToken');
    navigate('/');
  };

  if (loading) {
    return <h2>Loading Employee Dashboard...</h2>;
  }

  if (error) {
    return (
      <div>
        <h3>{error}</h3>
        <button onClick={() => navigate('/employee-login')}>
          Back to Login
        </button>
      </div>
    );
  }

  return (
    <div style={{ padding: '25px' }}>
      <h1>Welcome to TenantOS Employee Dashboard</h1>

      <h3>Employee Information</h3>

      <p>
        <strong>Employee ID:</strong> {employeeData?.employeeId}
      </p>

      <p>
        <strong>Profile Status:</strong>
        {employeeData?.isProfileComplete ? ' Completed' : ' Incomplete'}
      </p>

      <button onClick={handleLogout}>Logout</button>
    </div>
  );
}

export default EmployeeDashboard;
