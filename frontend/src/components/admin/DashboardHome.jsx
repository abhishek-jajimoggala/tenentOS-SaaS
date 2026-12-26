
import React from 'react';

const DashboardHome = ({
  dashboardData,
  setActivePage
}) => {
  return (
    <>
      <section className="admin-company-card">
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

      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <span>Total Employees</span>
          <h2>{dashboardData.totalEmployees}</h2>

          <span>Inactive / Pending</span>
          <h2 className="orange-text">
            {Math.max(
              0,
              dashboardData.totalEmployees -
                dashboardData.activeEmployees
            )}
          </h2>
        </div>
      </div>

      <section className="admin-panel">
        <div className="admin-panel-header">
          <div>
            <h2>Recent Employees</h2>
            <p>Latest employees registered in your company.</p>
          </div>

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
};

export default DashboardHome;
