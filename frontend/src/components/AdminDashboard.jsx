import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import '../css/AdminDashboard.css';
import '../css/AuthBackground.css';
import { useTheme } from "../context/ThemeContext";

// =====================================
// Available Company Themes
// =====================================

const themes = {
  blue: {
    name: 'Blue',
    primary: '#2563eb',
    sidebar: '#172554',
    background: '#eff6ff',
  },
  red: {
    name: 'Red',
    primary: '#dc2626',
    sidebar: '#7f1d1d',
    background: '#fef2f2',
  },
  purple: {
    name: 'Purple',
    primary: '#9333ea',
    sidebar: '#581c87',
    background: '#faf5ff',
  },
  green: {
    name: 'Green',
    primary: '#16a34a',
    sidebar: '#14532d',
    background: '#f0fdf4',
  },
  orange: {
    name: 'Orange',
    primary: '#ea580c',
    sidebar: '#7c2d12',
    background: '#fff7ed',
  },
  teal: {
    name: 'Teal',
    primary: '#0d9488',
    sidebar: '#134e4a',
    background: '#f0fdfa',
  },
  dark: {
    name: 'Dark',
    primary: '#475569',
    sidebar: '#0f172a',
    background: '#e2e8f0',
  },
};

// =====================================
// Admin Sidebar Menu
// =====================================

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


// =====================================
// Empty Employee Form
// =====================================

const emptyEmployeeForm = {
  fullName: '',
  email: '',
  password: '',
  role: 'Worker',
  department: '',
  designation: '',
  joiningDate: '',
  phoneNumber: '',
};

// =====================================
// Empty Task Form
// =====================================

const emptyTaskForm = {
  title: '',
  description: '',
  employeeId: '',
  deadline: '',
};

// =====================================
// Admin Dashboard Component
// =====================================

const AdminDashboard = () => {
  const navigate = useNavigate();

  const {
    logo,
    companyName,
    theme,
    refreshTheme
  } = useTheme();

  // Dashboard States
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

  // Theme States
  const [selectedTheme, setSelectedTheme] = useState('blue');
  const [savingTheme, setSavingTheme] = useState(false);
  const [themeMessage, setThemeMessage] = useState('');

  // Employee States
  const [employees, setEmployees] = useState([]);
  const [employeeLoading, setEmployeeLoading] = useState(false);
  const [employeeError, setEmployeeError] = useState('');
  const [employeeSearch, setEmployeeSearch] = useState('');
  const [employeeStatusFilter, setEmployeeStatusFilter] = useState('all');

  // Employee Details
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState('');

  // Add / Edit Employee
  const [showEmployeeForm, setShowEmployeeForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [employeeForm, setEmployeeForm] = useState(emptyEmployeeForm);
  const [savingEmployee, setSavingEmployee] = useState(false);
  const [employeeFormError, setEmployeeFormError] = useState('');
  const [employeeActionMessage, setEmployeeActionMessage] = useState('');

  // Employee Status Update
  const [updatingStatusId, setUpdatingStatusId] = useState(null);

  // Task States
  const [tasks, setTasks] = useState([]);
  const [taskForm, setTaskForm] = useState(emptyTaskForm);
  const [taskLoading, setTaskLoading] = useState(false);
  const [taskSaving, setTaskSaving] = useState(false);
  const [taskError, setTaskError] = useState('');
  const [taskMessage, setTaskMessage] = useState('');
  const [updatingTaskId, setUpdatingTaskId] = useState(null);
  const [taskReviewComment, setTaskReviewComment] = useState('');
  const [downloadingTaskId, setDownloadingTaskId] = useState(null);

  // Reports States
  const [reportsLoading, setReportsLoading] = useState(false);
  const [reportsError, setReportsError] = useState('');

  // =====================================
  // Fetch Dashboard Data
  // =====================================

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

  // =====================================
  // Fetch All Company Employees
  // =====================================

  const fetchEmployees = async () => {
    try {
      setEmployeeLoading(true);
      setEmployeeError('');
      setDetailsError('');
      setSelectedEmployee(null);

      const response = await api.get('/employees/admin/employees');

      if (response.data.success) {
        const employeeList = response.data.employees || [];

        setEmployees(employeeList);

        setDashboardData(prev => ({
          ...prev,
          totalEmployees:
            response.data.totalEmployees ?? employeeList.length,
          activeEmployees: response.data.activeEmployees ?? 0,
        }));
      }
    } catch (err) {
      setEmployeeError(
        err.response?.data?.message ||
        'Unable to fetch company employees.'
      );
    } finally {
      setEmployeeLoading(false);
    }
  };

  // =====================================
  // Fetch Employee Details
  // =====================================

  const fetchEmployeeDetails = async employeeId => {
    try {
      setDetailsLoading(true);
      setDetailsError('');
      setSelectedEmployee(null);

      const response = await api.get(
        `/employees/admin/employees/${employeeId}`
      );

      if (response.data.success) {
        setSelectedEmployee(response.data.employee);
      }
    } catch (err) {
      setDetailsError(
        err.response?.data?.message ||
        'Unable to fetch employee details.'
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  // =====================================
  // Fetch Company Tasks
  // =====================================

  const fetchTasks = async () => {
    try {
      setTaskLoading(true);
      setTaskError('');

      const response = await api.get('/tasks/submitted');

      if (response.data.success) {
        setTasks(response.data.tasks || []);
      }
    } catch (err) {
      setTaskError(
        err.response?.data?.message ||
        'Unable to fetch submitted tasks.'
      );
    } finally {
      setTaskLoading(false);
    }
  };

  // =====================================
  // Load Employees When Page Opens
  // =====================================

  useEffect(() => {
    if (activePage === 'Employees') {
      fetchEmployees();
    }
  }, [activePage]);

  // =====================================
  // Load Employees and Tasks on Tasks Page
  // =====================================

  useEffect(() => {
    if (activePage === 'Tasks') {
      fetchEmployees();
      fetchTasks();
    }
  }, [activePage]);

  // =====================================
  // Load Reports Data
  // =====================================

  useEffect(() => {
    if (activePage === 'Reports') {
      const loadReports = async () => {
        try {
          setReportsLoading(true);
          setReportsError('');

          await Promise.all([
            fetchEmployees(),
            fetchTasks(),
          ]);
        } catch (err) {
          setReportsError(
            err.message || 'Unable to load reports.'
          );
        } finally {
          setReportsLoading(false);
        }
      };

      loadReports();
    }
  }, [activePage]);

  // =====================================
  // Current Theme
  // =====================================

  const currentTheme = themes[selectedTheme] || themes.blue;

  // =====================================
  // Employee Search and Status Filter
  // =====================================

  const filteredEmployees = employees.filter(emp => {
    const search = employeeSearch.trim().toLowerCase();

    const matchesSearch =
      (emp.fullName || '').toLowerCase().includes(search) ||
      (emp.email || '').toLowerCase().includes(search) ||
      (emp.employeeId || '').toLowerCase().includes(search) ||
      (emp.department || '').toLowerCase().includes(search) ||
      (emp.designation || '').toLowerCase().includes(search);

    const status = (emp.status || '').toLowerCase();

    const matchesStatus =
      employeeStatusFilter === 'all' ||
      status === employeeStatusFilter;

    return matchesSearch && matchesStatus;
  });

  // =====================================
  // Open Add Employee Form
  // =====================================

  const handleAddEmployee = () => {
    setEditingEmployee(null);
    setEmployeeForm({ ...emptyEmployeeForm });
    setEmployeeFormError('');
    setEmployeeActionMessage('');
    setShowEmployeeForm(true);
  };

  // =====================================
  // Open Edit Employee Form
  // =====================================

  const handleEditEmployee = emp => {
    setEditingEmployee(emp);

    setEmployeeForm({
      fullName: emp.fullName || '',
      email: emp.email || '',
      password: '',
      role: emp.role || 'Worker',
      department: emp.department || '',
      designation: emp.designation || '',
      joiningDate: emp.joiningDate
        ? new Date(emp.joiningDate).toISOString().split('T')[0]
        : '',
      phoneNumber: emp.phoneNumber || '',
    });

    setEmployeeFormError('');
    setEmployeeActionMessage('');
    setShowEmployeeForm(true);
  };

  // =====================================
  // Employee Form Input Handler
  // =====================================

  const handleEmployeeFormChange = e => {
    const { name, value } = e.target;

    setEmployeeForm(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  // =====================================
  // Add / Edit Employee Submit
  // =====================================

  const handleEmployeeFormSubmit = async e => {
    e.preventDefault();

    try {
      setSavingEmployee(true);
      setEmployeeFormError('');
      setEmployeeActionMessage('');

      const payload = {
        fullName: employeeForm.fullName.trim(),
        email: employeeForm.email.trim(),
        role: employeeForm.role,
        department: employeeForm.department.trim(),
        designation: employeeForm.designation.trim(),
        joiningDate: employeeForm.joiningDate,
        phoneNumber: employeeForm.phoneNumber.trim(),
      };

      if (editingEmployee) {
        const response = await api.put(
          `/employees/admin/employees/${editingEmployee._id}`,
          payload
        );

        if (response.data.success) {
          setShowEmployeeForm(false);
          setEditingEmployee(null);

          setEmployeeActionMessage(
            'Employee updated successfully!'
          );

          await fetchEmployees();
        }
      } else {
        payload.password = employeeForm.password;

        const response = await api.post(
          '/employees/admin/employees',
          payload
        );

        if (response.data.success) {
          setShowEmployeeForm(false);
          setEmployeeForm({ ...emptyEmployeeForm });

          setEmployeeActionMessage(
            'Employee created successfully!'
          );

          await fetchEmployees();
        }
      }
    } catch (err) {
      setEmployeeFormError(
        err.response?.data?.message ||
        err.message ||
        'Unable to save employee details.'
      );
    } finally {
      setSavingEmployee(false);
    }
  };

  // =====================================
  // Activate / Deactivate Employee
  // =====================================

  const handleToggleEmployeeStatus = async emp => {
    const newStatus =
      emp.status === 'active' ? 'inactive' : 'active';

    const confirmMessage =
      `Are you sure you want to ${
        newStatus === 'active' ? 'activate' : 'deactivate'
      } ${emp.fullName || 'this employee'}?`;

    if (!window.confirm(confirmMessage)) {
      return;
    }

    try {
      setUpdatingStatusId(emp._id);
      setEmployeeError('');
      setEmployeeActionMessage('');

      const response = await api.patch(
        `/employees/admin/employees/${emp._id}/status`,
        { status: newStatus }
      );

      if (response.data.success) {
        setEmployeeActionMessage(
          `Employee ${
            newStatus === 'active' ? 'activated' : 'deactivated'
          } successfully!`
        );

        await fetchEmployees();
      }
    } catch (err) {
      setEmployeeError(
        err.response?.data?.message ||
        'Unable to update employee status.'
      );
    } finally {
      setUpdatingStatusId(null);
    }
  };

  // =====================================
  // Assign Task to Employee
  // =====================================

  const handleAssignTask = async e => {
    e.preventDefault();

    try {
      setTaskSaving(true);
      setTaskError('');
      setTaskMessage('');

      const payload = {
        title: taskForm.title.trim(),
        description: taskForm.description.trim(),
        employeeId: taskForm.employeeId,
        deadline: taskForm.deadline,
      };

      const response = await api.post('/tasks/assign', payload);

      if (response.data.success) {
        setTaskForm({ ...emptyTaskForm });
        setTaskMessage('Task assigned successfully!');

        await fetchTasks();
      }
    } catch (err) {
      setTaskError(
        err.response?.data?.message ||
        err.message ||
        'Unable to assign task.'
      );
    } finally {
      setTaskSaving(false);
    }
  };

  // =====================================
  // Approve / Reject Submitted Task
  // =====================================

  const handleTaskReview = async (taskId, decision) => {
    try {
      setUpdatingTaskId(taskId);
      setTaskError('');
      setTaskMessage('');

      const response = await api.patch(
        `/tasks/${taskId}/review`,
        {
          decision,
          reviewComment: taskReviewComment.trim(),
        }
      );

      if (response.data.success) {
        setTaskMessage(`Task ${decision.toLowerCase()} successfully!`);
        setTaskReviewComment('');
        await fetchTasks();
      }
    } catch (err) {
      setTaskError(
        err.response?.data?.message ||
        err.message ||
        `Unable to ${decision.toLowerCase()} task.`
      );
    } finally {
      setUpdatingTaskId(null);
    }
  };

  // =====================================
  // Download Employee Submitted Document
  // =====================================

  const handleDownloadTaskFile = async task => {
    try {
      setDownloadingTaskId(task._id);
      setTaskError('');

      const token = localStorage.getItem('adminToken');

      const tenant = JSON.parse(
        localStorage.getItem('tenant') || 'null'
      );

      const response = await fetch(
        `http://localhost:5000/api/tasks/${task._id}/download`,
        {
          method: 'GET',
          headers: {
            ...(token && {
              Authorization: `Bearer ${token}`,
            }),

            ...(tenant?.subdomain && {
              'x-tenant-subdomain': tenant.subdomain,
            }),
          },
        }
      );

      if (!response.ok) {
        let errorMessage = 'Unable to download document.';

        try {
          const data = await response.json();
          errorMessage = data.message || errorMessage;
        } catch {
          // Server may return a non-JSON error.
        }

        throw new Error(errorMessage);
      }

      const blob = await response.blob();
      const fileUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = fileUrl;

      // Backend sends submissionFileName to frontend.
      link.download =
        task.submissionFileName ||
        task.fileName ||
        'employee-submission';

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(fileUrl);
    } catch (err) {
      setTaskError(
        err.message || 'Unable to download employee document.'
      );
    } finally {
      setDownloadingTaskId(null);
    }
  };

  // =====================================
  // Save Company Theme
  // =====================================

  const handleSaveTheme = async () => {
    try {
      setSavingTheme(true);
      setThemeMessage('');

      const response = await api.put(
        '/tenants/theme',
        { theme: selectedTheme }
      );

      if (response.data.success) {
        setDashboardData(prev => ({
          ...prev,
          theme: selectedTheme,
        }));

        setThemeMessage(
          'Company theme updated successfully!'
        );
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

  // =====================================
  // Logout
  // =====================================

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('admin');

    navigate('/admin-login');
  };

  // =====================================
  // Theme Settings Page
  // =====================================

  const renderThemeSettings = () => (
    <section className="admin-panel">
      <h2>Company Theme Settings</h2>

      <p>Select a theme for your company's dashboard.</p>

      <div className="admin-theme-grid">
        {Object.keys(themes).map(themeKey => (
          <button
            key={themeKey}
            type="button"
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
              style={{
                background: themes[themeKey].primary,
              }}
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
        <p
          className={
            themeMessage.includes('successfully')
              ? 'admin-success'
              : 'admin-error'
          }
        >
          {themeMessage}
        </p>
      )}
    </section>
  );

  // =====================================
  // Dashboard Page
  // =====================================

  const renderDashboard = () => (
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
      <div className="admin-brand">
  <div className="admin-brand-icon">
    {logo ? (
      <img
        src={logo}
        alt={`${companyName || "Company"} Logo`}
        className="admin-company-logo"
      />
    ) : (
      "T"
    )}
  </div>

  <div className="admin-brand-details">
    <h2>{companyName || "TenantOS"}</h2>
    <span>Company Workspace</span>
  </div>
</div>

      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <span>Total Employees</span>
          <h2>{dashboardData.totalEmployees}</h2>
        </div>

        <div className="admin-stat-card">
          <span>Active Employees</span>
          <h2 className="green-text">
            {dashboardData.activeEmployees}
          </h2>
        </div>

        <div className="admin-stat-card">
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

  // =====================================
  // Employees Page
  // =====================================

  const renderEmployees = () => (
    <>
      <section className="admin-panel">
        <div className="admin-panel-header">
          <div>
            <h2>Company Employees</h2>
            <p>
              Manage all employees registered under your company.
            </p>
          </div>

          <div className="admin-employee-toolbar">
            <button
              className="admin-primary-btn"
              onClick={handleAddEmployee}
            >
              + Add Employee
            </button>

            <button
              className="admin-outline-btn"
              onClick={fetchEmployees}
              disabled={employeeLoading}
            >
              {employeeLoading ? 'Loading...' : 'Refresh Employees'}
            </button>
          </div>
        </div>

        {employeeActionMessage && (
          <div className="admin-success-box">
            {employeeActionMessage}
          </div>
        )}

        <div className="admin-stats-grid">
          <div className="admin-stat-card">
            <span>Total Employees</span>
            <h2>{employees.length}</h2>
          </div>

          <div className="admin-stat-card">
            <span>Active Employees</span>
            <h2 className="green-text">
              {employees.filter(emp => emp.status === 'active').length}
            </h2>
          </div>

          <div className="admin-stat-card">
            <span>Inactive / Pending</span>
            <h2 className="orange-text">
              {employees.filter(emp => emp.status !== 'active').length}
            </h2>
          </div>
        </div>

        <div className="admin-employee-filters">
          <div className="admin-search-box">
            <span>⌕</span>

            <input
              type="text"
              placeholder="Search name, email, employee ID, department..."
              value={employeeSearch}
              onChange={e => setEmployeeSearch(e.target.value)}
            />
          </div>

          <select
            className="admin-status-filter"
            value={employeeStatusFilter}
            onChange={e => setEmployeeStatusFilter(e.target.value)}
          >
            <option value="all">All Employees</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="pending">Pending</option>
          </select>

          <button
            className="admin-outline-btn"
            onClick={() => {
              setEmployeeSearch('');
              setEmployeeStatusFilter('all');
            }}
          >
            Reset
          </button>
        </div>

        {employeeLoading && (
          <p className="admin-loading">
            Loading company employees...
          </p>
        )}

        {employeeError && (
          <div className="admin-error-box">
            {employeeError}
          </div>
        )}

        {!employeeLoading &&
          !employeeError &&
          employees.length === 0 && (
            <div className="admin-empty-state">
              <h3>No Employees Found</h3>
              <p>Add your first employee to get started.</p>
            </div>
          )}

        {!employeeLoading &&
          !employeeError &&
          employees.length > 0 &&
          filteredEmployees.length === 0 && (
            <div className="admin-empty-state">
              <h3>No Matching Employees Found</h3>
              <p>Try another search or change the status filter.</p>
            </div>
          )}

        {!employeeLoading &&
          !employeeError &&
          filteredEmployees.length > 0 && (
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Photo</th>
                    <th>Employee ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Profile</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredEmployees.map(emp => (
                    <tr key={emp._id}>
                      <td>
                        {emp.profileImage ? (
                          <img
                            src={`http://localhost:5000${emp.profileImage}`}
                            alt={emp.fullName}
                            className="admin-employee-photo"
                          />
                        ) : (
                          <div className="admin-employee-avatar">
                            {(emp.fullName || 'E').charAt(0).toUpperCase()}
                          </div>
                        )}
                      </td>

                      <td>{emp.employeeId || 'Not Generated'}</td>
                      <td>{emp.fullName || 'Profile Incomplete'}</td>
                      <td>{emp.email || 'N/A'}</td>
                      <td>{emp.role || 'Worker'}</td>

                      <td>
                        <span
                          className={`admin-employee-status ${
                            emp.status || ''
                          }`}
                        >
                          {emp.status || 'N/A'}
                        </span>
                      </td>

                      <td>
                        {emp.isProfileComplete ? 'Completed' : 'Incomplete'}
                      </td>

                      <td>
                        <div className="admin-employee-actions">
                          <button
                            className="admin-outline-btn"
                            onClick={() => fetchEmployeeDetails(emp._id)}
                          >
                            View
                          </button>

                          <button
                            className="admin-edit-btn"
                            onClick={() => handleEditEmployee(emp)}
                          >
                            Edit
                          </button>

                          <button
                            className={
                              emp.status === 'active'
                                ? 'admin-deactivate-btn'
                                : 'admin-activate-btn'
                            }
                            disabled={updatingStatusId === emp._id}
                            onClick={() => handleToggleEmployeeStatus(emp)}
                          >
                            {updatingStatusId === emp._id
                              ? 'Updating...'
                              : emp.status === 'active'
                                ? 'Deactivate'
                                : 'Activate'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </section>

      {/* Add / Edit Employee Form */}

      {showEmployeeForm && (
        <section className="admin-panel admin-employee-form-panel">
          <div className="admin-panel-header">
            <div>
              <h2>
                {editingEmployee ? 'Edit Employee' : 'Add New Employee'}
              </h2>

              <p>
                {editingEmployee
                  ? 'Update employee information.'
                  : 'Create a new employee under your company.'}
              </p>
            </div>

            <button
              className="admin-outline-btn"
              onClick={() => setShowEmployeeForm(false)}
              disabled={savingEmployee}
            >
              Close
            </button>
          </div>

          {employeeFormError && (
            <div className="admin-error-box">
              {employeeFormError}
            </div>
          )}

          <form
            className="admin-employee-form"
            onSubmit={handleEmployeeFormSubmit}
          >
            <div className="admin-form-grid">
              <div className="admin-form-group">
                <label>Full Name *</label>
                <input
                  type="text"
                  name="fullName"
                  value={employeeForm.fullName}
                  onChange={handleEmployeeFormChange}
                  required
                  placeholder="Enter employee full name"
                />
              </div>

              <div className="admin-form-group">
                <label>Email *</label>
                <input
                  type="email"
                  name="email"
                  value={employeeForm.email}
                  onChange={handleEmployeeFormChange}
                  required
                  placeholder="employee@company.com"
                />
              </div>

              {!editingEmployee && (
                <div className="admin-form-group">
                  <label>Initial Password *</label>
                  <input
                    type="password"
                    name="password"
                    value={employeeForm.password}
                    onChange={handleEmployeeFormChange}
                    required
                    minLength={8}
                    placeholder="Set employee password"
                  />
                </div>
              )}

              <div className="admin-form-group">
                <label>Role *</label>
                <select
                  name="role"
                  value={employeeForm.role}
                  onChange={handleEmployeeFormChange}
                  required
                >
                  <option value="Worker">Worker</option>
                  <option value="Manager">Manager</option>
                </select>
              </div>

              <div className="admin-form-group">
                <label>Department</label>
                <input
                  type="text"
                  name="department"
                  value={employeeForm.department}
                  onChange={handleEmployeeFormChange}
                  placeholder="IT / HR / Development"
                />
              </div>

              <div className="admin-form-group">
                <label>Designation</label>
                <input
                  type="text"
                  name="designation"
                  value={employeeForm.designation}
                  onChange={handleEmployeeFormChange}
                  placeholder="Software Developer"
                />
              </div>

              <div className="admin-form-group">
                <label>Joining Date</label>
                <input
                  type="date"
                  name="joiningDate"
                  value={employeeForm.joiningDate}
                  onChange={handleEmployeeFormChange}
                />
              </div>

              <div className="admin-form-group">
                <label>Phone Number</label>
                <input
                  type="tel"
                  name="phoneNumber"
                  value={employeeForm.phoneNumber}
                  onChange={handleEmployeeFormChange}
                  placeholder="Enter phone number"
                />
              </div>
            </div>

            <div className="admin-form-actions">
              <button
                type="submit"
                className="admin-primary-btn"
                disabled={savingEmployee}
              >
                {savingEmployee
                  ? 'Saving...'
                  : editingEmployee
                    ? 'Update Employee'
                    : 'Create Employee'}
              </button>

              <button
                type="button"
                className="admin-outline-btn"
                onClick={() => setShowEmployeeForm(false)}
                disabled={savingEmployee}
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Selected Employee Full Details */}

      {(detailsLoading || detailsError || selectedEmployee) && (
        <section className="admin-panel admin-employee-details">
          <div className="admin-panel-header">
            <h2>Employee Full Details</h2>

            <button
              className="admin-outline-btn"
              onClick={() => {
                setSelectedEmployee(null);
                setDetailsError('');
              }}
            >
              Close Details
            </button>
          </div>

          {detailsLoading && (
            <p className="admin-loading">
              Loading employee details...
            </p>
          )}

          {detailsError && (
            <div className="admin-error-box">
              {detailsError}
            </div>
          )}

          {selectedEmployee && (
            <>
              <div className="admin-employee-details-header">
                {selectedEmployee.profileImage ? (
                  <img
                    src={`http://localhost:5000${selectedEmployee.profileImage}`}
                    alt={selectedEmployee.fullName}
                    className="admin-employee-large-photo"
                  />
                ) : (
                  <div className="admin-employee-large-avatar">
                    {(selectedEmployee.fullName || 'E')
                      .charAt(0)
                      .toUpperCase()}
                  </div>
                )}

                <div>
                  <h3>
                    {selectedEmployee.fullName || 'Employee Name Not Set'}
                  </h3>

                  <p>
                    {selectedEmployee.employeeId ||
                      'Employee ID Not Generated'}
                  </p>

                  <span
                    className={`admin-employee-status ${
                      selectedEmployee.status || ''
                    }`}
                  >
                    {selectedEmployee.status || 'N/A'}
                  </span>
                </div>
              </div>

              <div className="admin-employee-details-grid">
                <div>
                  <strong>Full Name</strong>
                  <span>{selectedEmployee.fullName || 'N/A'}</span>
                </div>

                <div>
                  <strong>Employee ID</strong>
                  <span>{selectedEmployee.employeeId || 'N/A'}</span>
                </div>

                <div>
                  <strong>Username</strong>
                  <span>{selectedEmployee.username || 'N/A'}</span>
                </div>

                <div>
                  <strong>Email</strong>
                  <span>{selectedEmployee.email || 'N/A'}</span>
                </div>

                <div>
                  <strong>Phone Number</strong>
                  <span>{selectedEmployee.phoneNumber || 'N/A'}</span>
                </div>

                <div>
                  <strong>Date of Birth</strong>
                  <span>
                    {selectedEmployee.dateOfBirth
                      ? new Date(
                          selectedEmployee.dateOfBirth
                        ).toLocaleDateString()
                      : 'N/A'}
                  </span>
                </div>

                <div>
                  <strong>Gender</strong>
                  <span>{selectedEmployee.gender || 'N/A'}</span>
                </div>

                <div>
                  <strong>Address</strong>
                  <span>{selectedEmployee.address || 'N/A'}</span>
                </div>

                <div>
                  <strong>Role</strong>
                  <span>{selectedEmployee.role || 'N/A'}</span>
                </div>

                <div>
                  <strong>Department</strong>
                  <span>{selectedEmployee.department || 'Not Assigned'}</span>
                </div>

                <div>
                  <strong>Designation</strong>
                  <span>{selectedEmployee.designation || 'Not Assigned'}</span>
                </div>

                <div>
                  <strong>Joining Date</strong>
                  <span>
                    {selectedEmployee.joiningDate
                      ? new Date(
                          selectedEmployee.joiningDate
                        ).toLocaleDateString()
                      : 'Not Assigned'}
                  </span>
                </div>

                <div>
                  <strong>Profile Completion</strong>
                  <span>
                    {selectedEmployee.isProfileComplete
                      ? 'Completed'
                      : 'Incomplete'}
                  </span>
                </div>

                <div>
                  <strong>GitHub</strong>
                  <span>
                    {selectedEmployee.githubUrl ? (
                      <a
                        href={selectedEmployee.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View GitHub Profile
                      </a>
                    ) : (
                      'N/A'
                    )}
                  </span>
                </div>

                <div>
                  <strong>LinkedIn</strong>
                  <span>
                    {selectedEmployee.linkedinUrl ? (
                      <a
                        href={selectedEmployee.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View LinkedIn Profile
                      </a>
                    ) : (
                      'N/A'
                    )}
                  </span>
                </div>

                <div>
                  <strong>Registered At</strong>
                  <span>
                    {selectedEmployee.createdAt
                      ? new Date(
                          selectedEmployee.createdAt
                        ).toLocaleString()
                      : 'N/A'}
                  </span>
                </div>

                <div>
                  <strong>Last Updated</strong>
                  <span>
                    {selectedEmployee.updatedAt
                      ? new Date(
                          selectedEmployee.updatedAt
                        ).toLocaleString()
                      : 'N/A'}
                  </span>
                </div>
              </div>
            </>
          )}
        </section>
      )}
    </>
  );

  // =====================================
  // Admin Tasks Page
  // =====================================

  const renderTasks = () => (
    <div className="task-page">
      <section className="admin-panel task-assign-card">
        <div className="task-heading">
          <div className="task-heading-icon">✓</div>

          <div>
            <h2>Assign New Task</h2>
            <p>Create a task and assign it to a company employee.</p>
          </div>

          <button
            className="task-refresh-btn"
            onClick={() => {
              fetchEmployees();
              fetchTasks();
            }}
            disabled={taskLoading}
          >
            ↻ {taskLoading ? 'Loading...' : 'Refresh'}
          </button>
        </div>

        {taskMessage && (
          <div className="admin-success-box">
            ✓ {taskMessage}
          </div>
        )}

        {taskError && (
          <div className="admin-error-box">
            {taskError}
          </div>
        )}

        {employeeError && (
          <div className="admin-error-box">
            {employeeError}
          </div>
        )}

        <form onSubmit={handleAssignTask} className="task-form">
          <div className="task-form-grid">
            <div className="task-field">
              <label>Task Title <span>*</span></label>

              <input
                type="text"
                value={taskForm.title}
                onChange={e =>
                  setTaskForm(prev => ({
                    ...prev,
                    title: e.target.value,
                  }))
                }
                required
                placeholder="Enter task title"
              />
            </div>

            <div className="task-field">
              <label>Assign Employee <span>*</span></label>

              <select
                value={taskForm.employeeId}
                onChange={e =>
                  setTaskForm(prev => ({
                    ...prev,
                    employeeId: e.target.value,
                  }))
                }
                required
              >
                <option value="">Choose an employee</option>

                {employees
                  .filter(emp => emp.status === 'active')
                  .map(emp => (
                    <option key={emp._id} value={emp.employeeId}>
                      {emp.fullName} ({emp.employeeId || emp.email})
                    </option>
                  ))}
              </select>
            </div>

            <div className="task-field">
              <label>Task Deadline <span>*</span></label>

              <input
                type="date"
                value={taskForm.deadline}
                onChange={e =>
                  setTaskForm(prev => ({
                    ...prev,
                    deadline: e.target.value,
                  }))
                }
                required
              />
            </div>

            <div className="task-field task-description-field">
              <label>Task Description <span>*</span></label>

              <textarea
                value={taskForm.description}
                onChange={e =>
                  setTaskForm(prev => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                rows="5"
                required
                placeholder="Explain the task, requirements and expected result..."
              />
            </div>
          </div>

          <div className="task-form-footer">
            <p><span>*</span> Required fields</p>

            <div className="task-form-buttons">
              <button
                type="button"
                className="task-reset-btn"
                onClick={() => {
                  setTaskForm({ ...emptyTaskForm });
                  setTaskMessage('');
                  setTaskError('');
                }}
              >
                Reset Form
              </button>

              <button
                type="submit"
                className="task-assign-btn"
                disabled={taskSaving || employees.length === 0}
              >
                {taskSaving ? 'Assigning Task...' : '＋ Assign Task'}
              </button>
            </div>
          </div>

          {employees.length === 0 && !employeeLoading && (
            <p className="admin-error">
              No active employees available. Add or activate an employee first.
            </p>
          )}
        </form>
      </section>

      {/* Review Comment Card */}

      <section className="admin-panel task-review-card">
        <div className="task-heading">
          <div className="task-review-icon">✎</div>

          <div>
            <h2>Task Review Feedback</h2>
            <p>Add feedback before approving or rejecting a submission.</p>
          </div>
        </div>

        <div className="task-field">
          <label>Review Comment</label>

          <textarea
            className="task-review-textarea"
            value={taskReviewComment}
            onChange={e => setTaskReviewComment(e.target.value)}
            rows="3"
            placeholder="Write feedback for the employee here..."
          />
        </div>
      </section>

      {/* Submitted Tasks */}

      <section className="admin-panel task-submissions-card">
        <div className="task-heading">
          <div className="task-submissions-icon">☑</div>

          <div>
            <h2>Submitted Tasks</h2>
            <p>Review employee submissions and manage task completion.</p>
          </div>

          <span className="task-count-badge">
            {tasks.length} Tasks
          </span>
        </div>

        {taskLoading && (
          <p className="admin-loading">Loading tasks...</p>
        )}

        {!taskLoading && tasks.length === 0 && !taskError && (
          <div className="task-empty-state">
            <div className="task-empty-icon">☑</div>
            <h3>No Submitted Tasks Yet</h3>
            <p>
              Assigned tasks will appear here after employees submit their work.
            </p>
          </div>
        )}

        {!taskLoading && tasks.length > 0 && (
          <div className="admin-table-wrapper task-table-wrapper">
            <table className="admin-table task-table">
              <thead>
                <tr>
                  <th>Task Details</th>
                  <th>Employee</th>
                  <th>Deadline</th>
                  <th>Status</th>
                  <th>Review Action</th>
                </tr>
              </thead>

              <tbody>
                {tasks.map(task => (
                  <tr key={task._id}>
                    <td className="task-details-cell">
                      <strong>{task.title}</strong>
                      <p>{task.description}</p>

                      {task.submissionText && (
                        <div className="task-submission-text">
                          <strong>Employee Submission</strong>
                          <p>{task.submissionText}</p>
                        </div>
                      )}

                      {/* Uploaded Document */}

                      {task.submissionFileName && (
                        <div className="task-submission-document">
                          <strong>Employee Uploaded Document</strong>

                          <p>
                            📄 {task.submissionFileName}
                          </p>

                          <button
                            type="button"
                            className="task-download-btn"
                            disabled={downloadingTaskId === task._id}
                            onClick={() => handleDownloadTaskFile(task)}
                          >
                            {downloadingTaskId === task._id
                              ? 'Downloading...'
                              : '⬇ Download Document'}
                          </button>
                        </div>
                      )}

                      {task.reviewComment && (
                        <div className="task-admin-feedback">
                          <strong>Admin Feedback</strong>
                          <p>{task.reviewComment}</p>
                        </div>
                      )}
                    </td>

                    <td>
                      {task.employeeId ||
                        task.assignedTo?.employeeId ||
                        task.assignedTo?.fullName ||
                        'Employee'}
                    </td>

                    <td>
                      {task.deadline
                        ? new Date(task.deadline).toLocaleDateString()
                        : 'N/A'}
                    </td>

                    <td>
                      <span
                        className={`admin-task-status ${
                          (task.status || '').toLowerCase().replace(/\s+/g, '-')
                        }`}
                      >
                        {task.status}
                      </span>
                    </td>

                    <td>
                      {task.status === 'Submitted' ? (
                        <div className="task-review-actions">
                          <button
                            type="button"
                            className="task-approve-btn"
                            disabled={updatingTaskId === task._id}
                            onClick={() => handleTaskReview(task._id, 'Approved')}
                          >
                            {updatingTaskId === task._id
                              ? 'Reviewing...'
                              : '✓ Approve'}
                          </button>

                          <button
                            type="button"
                            className="task-reject-btn"
                            disabled={updatingTaskId === task._id}
                            onClick={() => handleTaskReview(task._id, 'Rejected')}
                          >
                            ✕ Reject
                          </button>
                        </div>
                      ) : (
                        <span className="task-reviewed-label">
                          {task.status === 'Approved'
                            ? '✓ Approved'
                            : task.status === 'Rejected'
                              ? '✕ Rejected'
                              : 'Waiting for submission'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );

  // =====================================
  // Admin Reports Page
  // =====================================

  const renderReports = () => {
    const totalEmployees = employees.length;

    const activeEmployees = employees.filter(
      emp => emp.status === 'active'
    ).length;

    const inactiveEmployees = employees.filter(
      emp => emp.status !== 'active'
    ).length;

    const totalSubmissions = tasks.length;

    const approvedTasks = tasks.filter(
      task => task.status === 'Approved'
    ).length;

    const rejectedTasks = tasks.filter(
      task => task.status === 'Rejected'
    ).length;

    const pendingReviewTasks = tasks.filter(
      task => task.status === 'Submitted'
    ).length;

    // Employee-wise submission report

    const employeeReports = {};

    tasks.forEach(task => {
      const employeeName =
        task.assignedTo?.fullName ||
        task.assignedTo?.name ||
        task.employeeName ||
        task.employeeId ||
        task.assignedTo?.employeeId ||
        'Unknown Employee';

      if (!employeeReports[employeeName]) {
        employeeReports[employeeName] = {
          name: employeeName,
          total: 0,
          approved: 0,
          rejected: 0,
          pending: 0,
        };
      }

      employeeReports[employeeName].total++;

      if (task.status === 'Approved') {
        employeeReports[employeeName].approved++;
      } else if (task.status === 'Rejected') {
        employeeReports[employeeName].rejected++;
      } else if (task.status === 'Submitted') {
        employeeReports[employeeName].pending++;
      }
    });

    const employeeReportList = Object.values(employeeReports);

    return (
      <div className="admin-reports-page">

        {/* Reports Header */}

        <section className="admin-panel">
          <div className="admin-panel-header">
            <div>
              <h2>Company Reports & Analytics</h2>
              <p>
                Overview of employee activity and task submissions.
              </p>
            </div>

            <button
              className="admin-primary-btn"
              disabled={reportsLoading}
              onClick={async () => {
                try {
                  setReportsLoading(true);
                  setReportsError('');

                  await Promise.all([
                    fetchEmployees(),
                    fetchTasks(),
                  ]);
                } catch (err) {
                  setReportsError('Unable to refresh reports.');
                } finally {
                  setReportsLoading(false);
                }
              }}
            >
              {reportsLoading ? 'Refreshing...' : '↻ Refresh Reports'}
            </button>
          </div>

          {reportsError && (
            <div className="admin-error-box">
              {reportsError}
            </div>
          )}

          {reportsLoading && (
            <p className="admin-loading">
              Loading reports data...
            </p>
          )}
        </section>

        {/* Employee Statistics */}

        <section className="admin-panel">
          <h2>Employee Statistics</h2>
          <p>Current employee status across your company.</p>

          <div className="admin-stats-grid">
            <div className="admin-stat-card">
              <span>Total Employees</span>
              <h2>{totalEmployees}</h2>
            </div>

            <div className="admin-stat-card">
              <span>Active Employees</span>
              <h2 className="green-text">{activeEmployees}</h2>
            </div>

            <div className="admin-stat-card">
              <span>Inactive / Pending</span>
              <h2 className="orange-text">{inactiveEmployees}</h2>
            </div>
          </div>
        </section>

        {/* Task Statistics */}

        <section className="admin-panel">
          <h2>Task Submission Statistics</h2>
          <p>Overview of tasks returned by the submissions API.</p>

          <div className="admin-stats-grid">
            <div className="admin-stat-card">
              <span>Total Submissions</span>
              <h2>{totalSubmissions}</h2>
            </div>

            <div className="admin-stat-card">
              <span>Approved</span>
              <h2 className="green-text">{approvedTasks}</h2>
            </div>

            <div className="admin-stat-card">
              <span>Rejected</span>
              <h2 className="orange-text">{rejectedTasks}</h2>
            </div>

            <div className="admin-stat-card">
              <span>Pending Review</span>
              <h2>{pendingReviewTasks}</h2>
            </div>
          </div>
        </section>

        {/* Employee Submitted Documents Report */}

        <section className="admin-panel task-submissions-card">
          <div className="task-heading">
            <div className="task-submissions-icon">📁</div>

            <div>
              <h2>Employee Submitted Documents</h2>
              <p>
                View employee task submissions and download uploaded files for verification.
              </p>
            </div>

            <span className="task-count-badge">
              {tasks.length} Submissions
            </span>
          </div>

          {tasks.length === 0 ? (
            <div className="admin-empty-state">
              <h3>No Employee Documents</h3>
              <p>Uploaded employee task files will appear here.</p>
            </div>
          ) : (
            <div className="admin-table-wrapper task-table-wrapper">
              <table className="admin-table task-table">
                <thead>
                  <tr>
                    <th>Task Details</th>
                    <th>Employee</th>
                    <th>Submitted Text</th>
                    <th>Uploaded File</th>
                    <th>Status</th>
                    <th>Review</th>
                  </tr>
                </thead>

                <tbody>
                  {tasks.map(task => {
                    // Backend sends submissionFileName.
                    // It intentionally does not expose the server file path.
                    const fileName =
                      task.submissionFileName ||
                      task.fileName ||
                      '';

                    return (
                      <tr key={task._id}>
                        <td>
                          <strong>{task.title || 'Untitled Task'}</strong>
                          <p>{task.description || 'No description'}</p>

                          <small>
                            Deadline:{' '}
                            {task.deadline
                              ? new Date(task.deadline).toLocaleDateString()
                              : 'N/A'}
                          </small>
                        </td>

                        <td>
                          {task.assignedTo?.fullName ||
                            task.employeeName ||
                            task.employeeId ||
                            task.assignedTo?.employeeId ||
                            'Employee'}
                        </td>

                        <td>
                          {task.submissionText || 'No submission text'}
                        </td>

                        <td>
                          {fileName ? (
                            <div className="task-submission-document">
                              <strong>📄 {fileName}</strong>

                              <button
                                type="button"
                                className="task-download-btn"
                                disabled={downloadingTaskId === task._id}
                                onClick={() => handleDownloadTaskFile(task)}
                              >
                                {downloadingTaskId === task._id
                                  ? 'Downloading...'
                                  : '⬇ Download File'}
                              </button>
                            </div>
                          ) : (
                            <span>No file uploaded</span>
                          )}
                        </td>

                        <td>
                          <span
                            className={`admin-task-status ${
                              (task.status || '')
                                .toLowerCase()
                                .replace(/\s+/g, '-')
                            }`}
                          >
                            {task.status || 'N/A'}
                          </span>
                        </td>

                        <td>
                          {task.status === 'Submitted' ? (
                            <div className="task-review-actions">
                              <button
                                type="button"
                                className="task-approve-btn"
                                disabled={updatingTaskId === task._id}
                                onClick={() =>
                                  handleTaskReview(task._id, 'Approved')
                                }
                              >
                                ✓ Approve
                              </button>

                              <button
                                type="button"
                                className="task-reject-btn"
                                disabled={updatingTaskId === task._id}
                                onClick={() =>
                                  handleTaskReview(task._id, 'Rejected')
                                }
                              >
                                ✕ Reject
                              </button>
                            </div>
                          ) : (
                            <span className="task-reviewed-label">
                              {task.status || 'N/A'}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Employee-wise Task Report */}

        <section className="admin-panel">
          <div className="admin-panel-header">
            <div>
              <h2>Employee-wise Task Report</h2>
              <p>
                Task submissions and review status by employee.
              </p>
            </div>
          </div>

          {employeeReportList.length === 0 ? (
            <div className="admin-empty-state">
              <h3>No Submission Reports Available</h3>
              <p>
                Employee task reports will appear after submissions.
              </p>
            </div>
          ) : (
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Total Submissions</th>
                    <th>Approved</th>
                    <th>Rejected</th>
                    <th>Pending Review</th>
                  </tr>
                </thead>

                <tbody>
                  {employeeReportList.map((emp, index) => (
                    <tr key={`${emp.name}-${index}`}>
                      <td>
                        <strong>{emp.name}</strong>
                      </td>

                      <td>{emp.total}</td>

                      <td>
                        <span className="admin-employee-status active">
                          {emp.approved}
                        </span>
                      </td>

                      <td>
                        <span className="admin-employee-status inactive">
                          {emp.rejected}
                        </span>
                      </td>

                      <td>
                        <span className="admin-task-status submitted">
                          {emp.pending}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Task Status Breakdown */}

        <section className="admin-panel">
          <h2>Task Status Breakdown</h2>

          <div className="admin-report-status-list">
            <div className="admin-report-status-row">
              <span>Approved Submissions</span>
              <strong>{approvedTasks}</strong>
            </div>

            <div className="admin-report-status-row">
              <span>Rejected Submissions</span>
              <strong>{rejectedTasks}</strong>
            </div>

            <div className="admin-report-status-row">
              <span>Waiting for Admin Review</span>
              <strong>{pendingReviewTasks}</strong>
            </div>
          </div>
        </section>
      </div>
    );
  };

  // =====================================
  // Placeholder Modules
  // =====================================

  const renderPlaceholder = () => (
    <section className="admin-panel admin-placeholder">
      <div className="admin-placeholder-icon">
        ▤
      </div>

      <h2>{activePage}</h2>

      <p>
        This module is ready for UI integration.
        Backend functionality and API connection
        will be added next.
      </p>
    </section>
  );

  // =====================================
  // Main Dashboard Layout
  // =====================================

  return (
    <div
      className="admin-layout"
      style={{
        '--admin-primary': currentTheme.primary,
        '--admin-sidebar': currentTheme.sidebar,
        '--admin-background': currentTheme.background,
      }}
    >
      {/* Sidebar */}

      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="admin-brand-icon">
            T
          </div>

          <div>
            <h2>TenantOS</h2>
            <span>Company Workspace</span>
          </div>
        </div>

        <p className="admin-sidebar-label">
          ADMIN PANEL
        </p>

        <nav className="admin-menu">
          {menuItems.map(item => (
            <button
              key={item.name}
              className={`admin-menu-item ${
                activePage === item.name ? 'active' : ''
              }`}
              onClick={() => setActivePage(item.name)}
            >
              <span className="admin-menu-icon">
                {item.icon}
              </span>

              {item.name}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-sidebar-user">
            <div className="admin-avatar">
              {(dashboardData.admin?.fullName || 'A')
                .charAt(0)
                .toUpperCase()}
            </div>

            <div>
              <strong>
                {dashboardData.admin?.fullName || 'Company Admin'}
              </strong>

              <span>Administrator</span>
            </div>
          </div>

          <button
            className="admin-logout-btn"
            onClick={handleLogout}
          >
            ⇥ Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <h1>{activePage}</h1>

            <p>
              {dashboardData.companyName ||
                'Manage your company workspace'}
            </p>
          </div>

          <div className="admin-topbar-profile">
            <div className="admin-avatar">
              {(dashboardData.admin?.fullName || 'A')
                .charAt(0)
                .toUpperCase()}
            </div>

            <div>
              <strong>
                {dashboardData.admin?.fullName || 'Company Admin'}
              </strong>

              <span>Company Administrator</span>
            </div>
          </div>
        </header>

        {loading && (
          <p className="admin-loading">
            Loading dashboard data...
          </p>
        )}

        {error && (
          <div className="admin-error-box">
            {error}
          </div>
        )}

        {!loading && !error && (
          <div className="admin-content">
            {activePage === 'Dashboard' &&
              renderDashboard()}

            {activePage === 'Employees' &&
              renderEmployees()}

            {activePage === 'Tasks' &&
              renderTasks()}

            {activePage === 'Reports' &&
              renderReports()}

            {activePage === 'Settings' &&
              renderThemeSettings()}

            {![
              'Dashboard',
              'Employees',
              'Tasks',
              'Reports',
              'Settings',
            ].includes(activePage) &&
              renderPlaceholder()}
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
