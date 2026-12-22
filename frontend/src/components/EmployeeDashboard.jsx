
import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import api from '../services/api'
import Navbar from './Navbar'
import '../css/EmployeeDashboard.css'

// =====================================
// COMPANY THEMES
// =====================================

const themeColors = {
  blue: {
    primary: '#2563eb',
    sidebar: '#172554',
    background: '#f4f7fc'
  },
  red: {
    primary: '#dc2626',
    sidebar: '#7f1d1d',
    background: '#fef2f2'
  },
  purple: {
    primary: '#9333ea',
    sidebar: '#581c87',
    background: '#faf5ff'
  },
  green: {
    primary: '#16a34a',
    sidebar: '#14532d',
    background: '#f0fdf4'
  },
  orange: {
    primary: '#ea580c',
    sidebar: '#7c2d12',
    background: '#fff7ed'
  },
  teal: {
    primary: '#0d9488',
    sidebar: '#134e4a',
    background: '#f0fdfa'
  },
  dark: {
    primary: '#475569',
    sidebar: '#0f172a',
    background: '#f1f5f9'
  }
}

// =====================================
// EMPLOYEE SIDEBAR MENU
// =====================================

const menuItems = [
  { name: 'Dashboard', icon: '▦' },
  { name: 'My Projects', icon: '▣' },
  { name: 'Attendance', icon: '◷' },
  { name: 'Leave Request', icon: '▤' },
  { name: 'My Tasks', icon: '✓' },
  { name: 'Profile', icon: '♙' },
  { name: 'Reports', icon: '▥' },
  { name: 'Settings', icon: '⚙' }
]

// =====================================
// SAFE TENANT PARSER
// =====================================

const getSavedTenant = () => {
  try {
    return JSON.parse(localStorage.getItem('tenant') || 'null')
  } catch (error) {
    console.error('Saved Tenant Parse Error:', error)
    return null
  }
}

// =====================================
// EMPLOYEE DASHBOARD
// =====================================

function EmployeeDashboard() {
  const navigate = useNavigate()
  const location = useLocation()

  // =====================================
  // EMPLOYEE STATES
  // =====================================

  const [employeeData, setEmployeeData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  // =====================================
  // DASHBOARD STATES
  // =====================================

  const [companyTheme, setCompanyTheme] = useState('blue')
  const [activePage, setActivePage] = useState('Dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // =====================================
  // TASK STATES
  // =====================================

  const [myTasks, setMyTasks] = useState([])
  const [tasksLoading, setTasksLoading] = useState(false)
  const [tasksError, setTasksError] = useState('')
  const [taskMessage, setTaskMessage] = useState('')

  const [submissionTexts, setSubmissionTexts] = useState({})
  const [submissionFiles, setSubmissionFiles] = useState({})
  const [submittingTask, setSubmittingTask] = useState('')

  // Used to reset file inputs after successful submission
  const [fileInputReset, setFileInputReset] = useState(0)

  // =====================================
  // TENANT INFORMATION
  // =====================================

  const tenant =
    location.state?.tenant ||
    getSavedTenant()

  const selectedTheme =
    themeColors[companyTheme] || themeColors.blue

  const pageStyle = {
    '--company-primary': selectedTheme.primary,
    '--company-sidebar': selectedTheme.sidebar,
    '--company-background': selectedTheme.background
  }

  // =====================================
  // FETCH COMPANY THEME
  // =====================================

  useEffect(() => {
    let isMounted = true

    const fetchCompanyTheme = async () => {
      if (!tenant?.subdomain) return

      try {
        const response = await api.get(
          `/tenants/theme/${encodeURIComponent(tenant.subdomain)}`
        )

        if (
          isMounted &&
          response.data?.success
        ) {
          const theme = response.data.theme || 'blue'

          if (themeColors[theme]) {
            setCompanyTheme(theme)
          } else {
            setCompanyTheme('blue')
          }
        }
      } catch (err) {
        console.error(
          'Employee Dashboard Theme Error:',
          err.message
        )
      }
    }

    fetchCompanyTheme()

    return () => {
      isMounted = false
    }
  }, [tenant?.subdomain])

  // =====================================
  // FETCH EMPLOYEE DASHBOARD
  // =====================================

  useEffect(() => {
    let isMounted = true

    const fetchDashboard = async () => {
      try {
        setLoading(true)
        setError('')

        const token = localStorage.getItem('employeeToken')

        if (!token) {
          throw new Error(
            'Employee token not found. Please login again.'
          )
        }

        if (!tenant?.subdomain) {
          throw new Error(
            'Company information not found. Please login again.'
          )
        }

        const response = await api.get(
          '/employees/dashboard-test',
          {
            headers: {
              Authorization: `Bearer ${token}`,
              'x-tenant-subdomain': tenant.subdomain
            }
          }
        )

        if (isMounted) {
          setEmployeeData(response.data)
        }
      } catch (err) {
        // If backend says profile is incomplete,
        // redirect employee to profile completion page.

        if (
          err.response?.data?.nextStep === 'complete-profile'
        ) {
          navigate('/employee-complete-profile', {
            state: { tenant },
            replace: true
          })

          return
        }

        if (isMounted) {
          setError(
            err.response?.data?.message ||
            err.message ||
            'Failed to load dashboard'
          )
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    fetchDashboard()

    return () => {
      isMounted = false
    }
  }, [tenant?.subdomain, navigate])

  // =====================================
  // FETCH EMPLOYEE ASSIGNED TASKS
  // =====================================

  const fetchMyTasks = async () => {
    try {
      setTasksLoading(true)
      setTasksError('')

      const token = localStorage.getItem('employeeToken')

      if (!token) {
        throw new Error(
          'Employee login token missing. Please login again.'
        )
      }

      if (!tenant?.subdomain) {
        throw new Error(
          'Company information not found.'
        )
      }

      const response = await api.get(
        '/tasks/my-tasks',
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'x-tenant-subdomain': tenant.subdomain
          }
        }
      )

      setMyTasks(
        Array.isArray(response.data?.tasks)
          ? response.data.tasks
          : []
      )
    } catch (err) {
      setTasksError(
        err.response?.data?.message ||
        err.message ||
        'Unable to load assigned tasks'
      )
    } finally {
      setTasksLoading(false)
    }
  }

  // =====================================
  // EMPLOYEE TASK SUBMISSION
  // =====================================

  const handleSubmitTask = async (taskId) => {
    try {
      setTasksError('')
      setTaskMessage('')

      const submissionText =
        submissionTexts[taskId] || ''

      const selectedFile =
        submissionFiles[taskId] || null

      // Text OR file is compulsory

      if (
        !submissionText.trim() &&
        !selectedFile
      ) {
        setTasksError(
          'Please enter submission details or attach a document.'
        )
        return
      }

      const token = localStorage.getItem('employeeToken')

      if (!token) {
        throw new Error(
          'Employee login token missing. Please login again.'
        )
      }

      if (!tenant?.subdomain) {
        throw new Error(
          'Company information not found.'
        )
      }

      const formData = new FormData()

      formData.append('taskId', taskId)

      formData.append(
        'submissionText',
        submissionText.trim()
      )

      if (selectedFile) {
        formData.append(
          'submissionFile',
          selectedFile
        )
      }

      setSubmittingTask(taskId)

      const response = await api.post(
        '/tasks/submit',
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'x-tenant-subdomain': tenant.subdomain
          }
        }
      )

      // Clear input states after successful submission

      setSubmissionTexts(prev => ({
        ...prev,
        [taskId]: ''
      }))

      setSubmissionFiles(prev => ({
        ...prev,
        [taskId]: null
      }))

      // Reset HTML file input

      setFileInputReset(prev => prev + 1)

      // Show success message

      setTaskMessage(
        response.data?.message ||
        'Task submitted successfully!'
      )

      // Refresh task list

      await fetchMyTasks()
    } catch (err) {
      setTasksError(
        err.response?.data?.message ||
        err.message ||
        'Task submission failed'
      )
    } finally {
      setSubmittingTask('')
    }
  }

  // =====================================
  // LOGOUT
  // =====================================

  const handleLogout = () => {
    localStorage.removeItem('employeeToken')

    navigate('/employee-login', {
      state: { tenant },
      replace: true
    })
  }

  // =====================================
  // EMPLOYEE INFORMATION
  // =====================================

  const employee =
    employeeData?.employee ||
    employeeData

  const employeeName =
    employeeData?.name ||
    employee?.name ||
    employee?.fullName ||
    'Employee'

  const employeeId =
    employeeData?.employeeId ||
    employee?.employeeId ||
    'Not Available'

  const profileComplete =
    employeeData?.isProfileComplete ??
    employee?.isProfileComplete ??
    false

  // =====================================
  // PROFILE NAVIGATION
  // =====================================

  const handleProfile = () => {
    navigate('/employee-profile', {
      state: {
        tenant,
        employee
      }
    })
  }

  // =====================================
  // SIDEBAR MENU HANDLER
  // =====================================

  const handleMenuClick = (item) => {
    setActivePage(item.name)
    setSidebarOpen(false)

    if (item.name === 'Profile') {
      handleProfile()
      return
    }

    if (item.name === 'My Tasks') {
      fetchMyTasks()
    }
  }

  // =====================================
  // LOADING SCREEN
  // =====================================

  if (loading) {
    return (
      <div
        className="employee-dashboard-page"
        style={pageStyle}
      >
        <div className="employee-dashboard-loading">
          <div className="employee-loader"></div>

          <h2>
            Loading Employee Dashboard...
          </h2>
        </div>
      </div>
    )
  }

  // =====================================
  // ERROR SCREEN
  // =====================================

  if (error) {
    return (
      <div
        className="employee-dashboard-page"
        style={pageStyle}
      >
        <div className="employee-dashboard-error">
          <h2>
            Unable to Load Dashboard
          </h2>

          <p>{error}</p>

          <button
            onClick={() => {
              localStorage.removeItem('employeeToken')

              navigate('/employee-login', {
                state: { tenant },
                replace: true
              })
            }}
          >
            Back to Login
          </button>
        </div>
      </div>
    )
  }

  // =====================================
  // MAIN DASHBOARD
  // =====================================

  return (
    <div
      className="employee-dashboard-page"
      style={pageStyle}
    >
      <Navbar
        type="dashboard"
        companyName={
          tenant?.companyName || 'TenantOS'
        }
        userName={employeeName}
        role="Employee"
        onLogout={handleLogout}
      />

      <div className="employee-app-layout">

        {/* MOBILE SIDEBAR OVERLAY */}

        {sidebarOpen && (
          <div
            className="employee-sidebar-overlay"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* SIDEBAR */}

        <aside
          className={`employee-sidebar ${
            sidebarOpen ? 'sidebar-open' : ''
          }`}
        >
          <div className="employee-sidebar-brand">
            <div className="employee-brand-logo">
              T
            </div>

            <div>
              <h2>TenantOS</h2>
              <p>Employee Workspace</p>
            </div>
          </div>

          <div className="employee-sidebar-label">
            WORKSPACE
          </div>

          <nav className="employee-sidebar-menu">
            {menuItems.map(item => (
              <button
                key={item.name}
                className={`employee-menu-item ${
                  activePage === item.name
                    ? 'active'
                    : ''
                }`}
                onClick={() => handleMenuClick(item)}
              >
                <span className="employee-menu-icon">
                  {item.icon}
                </span>

                <span>{item.name}</span>

                {activePage === item.name && (
                  <span className="employee-menu-active-dot"></span>
                )}
              </button>
            ))}
          </nav>

          {/* SIDEBAR BOTTOM */}

          <div className="employee-sidebar-bottom">
            <div className="employee-sidebar-help">
              <div className="employee-help-icon">
                ?
              </div>

              <div>
                <strong>Need help?</strong>
                <p>Contact your administrator</p>
              </div>
            </div>

            <button
              className="employee-logout-button"
              onClick={handleLogout}
            >
              <span>⇥</span> Logout
            </button>
          </div>
        </aside>

        {/* MAIN CONTENT */}

        <main className="employee-main-content">

          {/* TOPBAR */}

          <div className="employee-topbar">
            <button
              className="employee-mobile-menu"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle sidebar menu"
            >
              ☰
            </button>

            <div className="employee-breadcrumb">
              Workspace <span>/</span>{' '}
              <strong>{activePage}</strong>
            </div>

            <div className="employee-topbar-right">
              <div className="employee-company-chip">
                <span className="employee-company-dot"></span>

                {tenant?.companyName || 'My Company'}
              </div>

              <div className="employee-topbar-avatar">
                {employeeName.charAt(0).toUpperCase()}
              </div>
            </div>
          </div>

          {/* =====================================
              DASHBOARD PAGE
          ===================================== */}

          {activePage === 'Dashboard' ? (
            <div className="employee-page-body">

              {/* WELCOME BANNER */}

              <section className="employee-welcome-banner">
                <div className="employee-welcome-text">
                  <span className="employee-eyebrow">
                    EMPLOYEE WORKSPACE
                  </span>

                  <h1>
                    Good day, {employeeName}! <span>👋</span>
                  </h1>

                  <p>
                    Welcome back! Here's what's happening
                    in your workspace today.
                  </p>

                  <div className="employee-welcome-status">
                    <span className="employee-status-dot"></span>
                    Your workspace is ready
                  </div>
                </div>

                <div className="employee-welcome-art">
                  <div className="employee-art-circle"></div>

                  <div className="employee-art-card">
                    <span>✦</span>
                    <strong>Stay productive</strong>
                    <small>Make today count</small>
                  </div>

                  <div className="employee-art-emoji">
                    🚀
                  </div>
                </div>
              </section>

              {/* OVERVIEW */}

              <section className="employee-section-heading">
                <div>
                  <h2>Overview</h2>
                  <p>Your employee account at a glance</p>
                </div>

                <span className="employee-date-chip">
                  ◷{' '}
                  {new Date().toLocaleDateString(
                    'en-IN',
                    {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric'
                    }
                  )}
                </span>
              </section>

              {/* DASHBOARD CARDS */}

              <section className="employee-dashboard-cards">

                <div className="employee-info-card">
                  <div className="employee-card-icon employee-icon-blue">
                    ♙
                  </div>

                  <div>
                    <p>Employee ID</p>

                    <h3>{employeeId}</h3>

                    <span className="employee-card-caption">
                      Your account identifier
                    </span>
                  </div>
                </div>

                <div className="employee-info-card">
                  <div className="employee-card-icon employee-icon-purple">
                    ▣
                  </div>

                  <div>
                    <p>Account Type</p>
                    <h3>Employee</h3>

                    <span className="employee-card-caption">
                      Workspace access
                    </span>
                  </div>
                </div>

                <div className="employee-info-card">
                  <div
                    className={`employee-card-icon ${
                      profileComplete
                        ? 'employee-icon-green'
                        : 'employee-icon-orange'
                    }`}
                  >
                    {profileComplete ? '✓' : '◷'}
                  </div>

                  <div>
                    <p>Profile Status</p>

                    <h3
                      className={
                        profileComplete
                          ? 'profile-complete'
                          : 'profile-incomplete'
                      }
                    >
                      {profileComplete
                        ? 'Completed'
                        : 'Incomplete'}
                    </h3>

                    <span className="employee-card-caption">
                      {profileComplete
                        ? 'Account information ready'
                        : 'Action required'}
                    </span>
                  </div>
                </div>

              </section>

              {/* COMPANY AND PROFILE GRID */}

              <div className="employee-content-grid">

                <section className="employee-company-section">
                  <div className="employee-panel-heading">
                    <div>
                      <h2>Company Information</h2>
                      <p>Your workspace details</p>
                    </div>

                    <span className="employee-panel-icon">
                      ▤
                    </span>
                  </div>

                  <div className="employee-company-details">
                    <div>
                      <span>Company Name</span>

                      <strong>
                        {tenant?.companyName || 'Not Available'}
                      </strong>
                    </div>

                    <div>
                      <span>Tenant ID</span>

                      <strong>
                        {tenant?.tenantId || 'Not Available'}
                      </strong>
                    </div>

                    <div>
                      <span>Workspace</span>

                      <strong>
                        {tenant?.subdomain || 'Not Available'}
                      </strong>
                    </div>
                  </div>
                </section>

                <section className="employee-profile-section">
                  <div className="employee-profile-info">
                    <div className="employee-profile-icon">
                      {employeeName.charAt(0).toUpperCase()}
                    </div>

                    <div>
                      <span className="employee-eyebrow">
                        MY ACCOUNT
                      </span>

                      <h2>{employeeName}</h2>

                      <p>Employee Workspace</p>
                    </div>
                  </div>

                  <div className="employee-profile-progress">
                    <div className="employee-progress-heading">
                      <span>Profile completion</span>

                      <strong>
                        {profileComplete
                          ? '100%'
                          : 'Incomplete'}
                      </strong>
                    </div>

                    <div className="employee-progress-track">
                      <div
                        style={{
                          width: profileComplete
                            ? '100%'
                            : '35%'
                        }}
                      ></div>
                    </div>
                  </div>

                  {!profileComplete && (
                    <button
                      className="employee-primary-button"
                      onClick={() =>
                        navigate(
                          '/employee-complete-profile',
                          {
                            state: {
                              tenant,
                              employee
                            }
                          }
                        )
                      }
                    >
                      Complete Profile →
                    </button>
                  )}

                  <button
                    className="employee-secondary-button"
                    onClick={handleProfile}
                  >
                    View My Profile →
                  </button>
                </section>

              </div>

              {/* QUICK ACCESS */}

              <section className="employee-quick-access">
                <div className="employee-panel-heading">
                  <div>
                    <h2>Quick Access</h2>
                    <p>Jump into your workspace</p>
                  </div>
                </div>

                <div className="employee-quick-grid">
                  {menuItems.slice(1, 5).map(item => (
                    <button
                      key={item.name}
                      className="employee-quick-card"
                      onClick={() => handleMenuClick(item)}
                    >
                      <span>{item.icon}</span>

                      <strong>{item.name}</strong>

                      <small>Open section →</small>
                    </button>
                  ))}
                </div>
              </section>

            </div>

          ) : activePage === 'My Tasks' ? (

            /* =====================================
               MY TASKS PAGE
            ===================================== */

            <div className="employee-page-body">

              <section className="employee-section-heading employee-inner-page-heading">
                <div>
                  <span className="employee-eyebrow">
                    EMPLOYEE WORKSPACE
                  </span>

                  <h1>My Tasks</h1>

                  <p>
                    View tasks assigned by your company administrator.
                  </p>
                </div>

                <button
                  className="employee-primary-button"
                  onClick={fetchMyTasks}
                  disabled={tasksLoading}
                >
                  {tasksLoading
                    ? 'Loading...'
                    : '↻ Refresh Tasks'}
                </button>
              </section>

              {/* TASK ERROR */}

              {tasksError && (
                <div
                  style={{
                    background: '#fee2e2',
                    color: '#991b1b',
                    padding: '15px 20px',
                    borderRadius: '12px',
                    marginBottom: '20px',
                    border: '1px solid #fecaca'
                  }}
                >
                  <strong>Task Error</strong>

                  <p style={{ marginBottom: 0 }}>
                    {tasksError}
                  </p>
                </div>
              )}

              {/* TASK SUCCESS MESSAGE */}

              {taskMessage && (
                <div
                  style={{
                    background: '#dcfce7',
                    color: '#166534',
                    padding: '15px 20px',
                    borderRadius: '12px',
                    marginBottom: '20px',
                    border: '1px solid #bbf7d0'
                  }}
                >
                  ✓ {taskMessage}
                </div>
              )}

              {/* TASK LOADING */}

              {tasksLoading && (
                <section className="employee-coming-soon-panel">
                  <div className="employee-coming-soon-icon">
                    ◷
                  </div>

                  <h2>Loading Your Tasks</h2>

                  <p>
                    Please wait while we fetch your assigned tasks.
                  </p>
                </section>
              )}

              {/* NO TASKS */}

              {!tasksLoading &&
                !tasksError &&
                myTasks.length === 0 && (
                  <section className="employee-coming-soon-panel">
                    <div className="employee-coming-soon-icon">
                      ✓
                    </div>

                    <h2>No Tasks Assigned Yet</h2>

                    <p>
                      Your administrator has not assigned any
                      tasks to you yet.
                    </p>

                    <button
                      className="employee-primary-button"
                      onClick={fetchMyTasks}
                    >
                      Check Again →
                    </button>
                  </section>
                )}

              {/* TASK LIST */}

              {!tasksLoading && myTasks.length > 0 && (
                <>
                  <section className="employee-section-heading">
                    <div>
                      <h2>Assigned Tasks</h2>

                      <p>
                        You have {myTasks.length} task
                        {myTasks.length !== 1 ? 's' : ''}
                        {' '}in your workspace.
                      </p>
                    </div>
                  </section>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns:
                        'repeat(auto-fit, minmax(290px, 1fr))',
                      gap: '22px'
                    }}
                  >
                    {myTasks.map(task => (
                      <section
                        key={task._id}
                        className="employee-info-card"
                        style={{
                          display: 'block',
                          padding: '25px',
                          borderRadius: '16px',
                          minWidth: 0
                        }}
                      >

                        {/* TASK TITLE AND STATUS */}

                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'flex-start',
                            gap: '12px'
                          }}
                        >
                          <h2
                            style={{
                              margin: 0,
                              fontSize: '20px',
                              color: '#1e293b',
                              overflowWrap: 'anywhere'
                            }}
                          >
                            {task.title}
                          </h2>

                          <span
                            style={{
                              background:
                                task.status === 'Approved'
                                  ? '#dcfce7'
                                  : task.status === 'Rejected'
                                  ? '#fee2e2'
                                  : task.status === 'Submitted'
                                  ? '#dbeafe'
                                  : task.status === 'Expired'
                                  ? '#f1f5f9'
                                  : '#fef3c7',

                              color:
                                task.status === 'Approved'
                                  ? '#166534'
                                  : task.status === 'Rejected'
                                  ? '#991b1b'
                                  : task.status === 'Submitted'
                                  ? '#1d4ed8'
                                  : task.status === 'Expired'
                                  ? '#475569'
                                  : '#92400e',

                              padding: '6px 10px',
                              borderRadius: '20px',
                              fontSize: '12px',
                              fontWeight: '600',
                              whiteSpace: 'nowrap'
                            }}
                          >
                            {task.status || 'Assigned'}
                          </span>
                        </div>

                        {/* DESCRIPTION */}

                        <p
                          style={{
                            color: '#64748b',
                            lineHeight: '1.7',
                            marginTop: '15px',
                            overflowWrap: 'anywhere'
                          }}
                        >
                          {task.description}
                        </p>

                        {/* DEADLINE */}

                        <div
                          style={{
                            background: 'var(--company-background)',
                            padding: '14px',
                            borderRadius: '10px',
                            marginTop: '15px'
                          }}
                        >
                          <strong>◷ Deadline</strong>

                          <p style={{ margin: '5px 0 0' }}>
                            {task.deadline
                              ? new Date(
                                  task.deadline
                                ).toLocaleString('en-IN')
                              : 'Not specified'}
                          </p>
                        </div>

                        {/* REVIEW COMMENTS */}

                        {task.reviewComment && (
                          <div
                            style={{
                              marginTop: '15px',
                              padding: '12px',
                              background: '#f1f5f9',
                              borderRadius: '10px'
                            }}
                          >
                            <strong>Admin Review</strong>

                            <p style={{ margin: '5px 0 0' }}>
                              {task.reviewComment}
                            </p>
                          </div>
                        )}

                        {/* SUBMISSION FORM */}

                        {[
                          'Assigned',
                          'In Progress'
                        ].includes(task.status) && (
                          <div style={{ marginTop: '20px' }}>

                            <label
                              style={{
                                display: 'block',
                                fontWeight: '600',
                                marginBottom: '8px',
                                color: '#334155'
                              }}
                            >
                              Task Submission
                            </label>

                            <textarea
                              rows={4}
                              placeholder="Enter your completed task details..."
                              value={
                                submissionTexts[task._id] || ''
                              }
                              onChange={e =>
                                setSubmissionTexts(prev => ({
                                  ...prev,
                                  [task._id]: e.target.value
                                }))
                              }
                              style={{
                                width: '100%',
                                padding: '12px',
                                border: '1px solid #cbd5e1',
                                borderRadius: '10px',
                                boxSizing: 'border-box',
                                resize: 'vertical',
                                fontFamily: 'inherit',
                                fontSize: '14px'
                              }}
                            />

                            <label
                              style={{
                                display: 'block',
                                fontWeight: '600',
                                margin: '15px 0 8px',
                                color: '#334155'
                              }}
                            >
                              Attach Document (Optional)
                            </label>

                            <input
                              key={`${task._id}-${fileInputReset}`}
                              type="file"
                              onChange={e =>
                                setSubmissionFiles(prev => ({
                                  ...prev,
                                  [task._id]:
                                    e.target.files?.[0] || null
                                }))
                              }
                              style={{
                                width: '100%',
                                fontSize: '13px'
                              }}
                            />

                            {submissionFiles[task._id] && (
                              <p
                                style={{
                                  color: '#64748b',
                                  fontSize: '12px',
                                  marginTop: '8px',
                                  overflowWrap: 'anywhere'
                                }}
                              >
                                Selected:{' '}
                                {submissionFiles[task._id].name}
                              </p>
                            )}

                            <button
                              className="employee-primary-button"
                              onClick={() =>
                                handleSubmitTask(task._id)
                              }
                              disabled={
                                submittingTask === task._id
                              }
                              style={{
                                width: '100%',
                                marginTop: '18px',
                                opacity:
                                  submittingTask === task._id
                                    ? 0.6
                                    : 1
                              }}
                            >
                              {submittingTask === task._id
                                ? 'Submitting Task...'
                                : 'Submit Completed Task →'}
                            </button>
                          </div>
                        )}

                        {/* SUBMITTED */}

                        {task.status === 'Submitted' && (
                          <p
                            style={{
                              color: '#2563eb',
                              fontWeight: '600',
                              marginTop: '20px'
                            }}
                          >
                            ✓ Task submitted. Waiting for Admin review.
                          </p>
                        )}

                        {/* APPROVED */}

                        {task.status === 'Approved' && (
                          <p
                            style={{
                              color: '#16a34a',
                              fontWeight: '600',
                              marginTop: '20px'
                            }}
                          >
                            ✓ Your task has been approved.
                          </p>
                        )}

                        {/* REJECTED */}

                        {task.status === 'Rejected' && (
                          <p
                            style={{
                              color: '#dc2626',
                              fontWeight: '600',
                              marginTop: '20px'
                            }}
                          >
                            Task rejected. Check Admin review comments.
                          </p>
                        )}

                        {/* EXPIRED */}

                        {task.status === 'Expired' && (
                          <p
                            style={{
                              color: '#64748b',
                              fontWeight: '600',
                              marginTop: '20px'
                            }}
                          >
                            This task deadline has expired.
                          </p>
                        )}

                      </section>
                    ))}
                  </div>
                </>
              )}

            </div>

          ) : (

            /* =====================================
               OTHER WORKSPACE PAGES
            ===================================== */

            <div className="employee-page-body">

              <section className="employee-section-heading employee-inner-page-heading">
                <div>
                  <span className="employee-eyebrow">
                    EMPLOYEE WORKSPACE
                  </span>

                  <h1>{activePage}</h1>

                  <p>
                    Manage and view your{' '}
                    {activePage.toLowerCase()}{' '}
                    information.
                  </p>
                </div>
              </section>

              <section className="employee-coming-soon-panel">
                <div className="employee-coming-soon-icon">
                  {menuItems.find(
                    item => item.name === activePage
                  )?.icon || '▦'}
                </div>

                <h2>{activePage}</h2>

                <p>
                  This section is ready for UI integration.
                  Its data and actions can be connected to
                  your existing TenantOS APIs.
                </p>

                {activePage === 'Profile' && (
                  <button
                    className="employee-primary-button"
                    onClick={handleProfile}
                  >
                    Open Employee Profile →
                  </button>
                )}
              </section>

            </div>
          )}

        </main>
      </div>
    </div>
  )
}

export default EmployeeDashboard
