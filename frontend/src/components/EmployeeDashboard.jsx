
import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import api from '../services/api'
import Navbar from './Navbar'
import '../css/EmployeeDashboard.css'

const themeColors = {
  blue: {
    primary: '#2563eb',
    sidebar: '#172554',
    background: '#eff6ff'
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
    background: '#e2e8f0'
  }
}

function EmployeeDashboard() {
  const navigate = useNavigate()
  const location = useLocation()

  const [employeeData, setEmployeeData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [companyTheme, setCompanyTheme] = useState('blue')

  const tenant =
    location.state?.tenant ||
    JSON.parse(localStorage.getItem('tenant') || 'null')

  // FETCH COMPANY THEME
  useEffect(() => {
    const fetchCompanyTheme = async () => {
      if (!tenant?.subdomain) return

      try {
        const response = await api.get(
          `/tenants/theme/${tenant.subdomain}`
        )

        if (response.data?.success) {
          setCompanyTheme(response.data.theme || 'blue')
        }
      } catch (err) {
        console.error('Employee Dashboard Theme Error:', err)
      }
    }

    fetchCompanyTheme()
  }, [tenant?.subdomain])

  const selectedTheme =
    themeColors[companyTheme] || themeColors.blue

  // FETCH EMPLOYEE DASHBOARD DATA
  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true)
        setError('')

        const token = localStorage.getItem('employeeToken')

        if (!token) {
          throw new Error('Employee token not found. Please login.')
        }

        if (!tenant?.subdomain) {
          throw new Error(
            'Company information not found. Please login again.'
          )
        }

        const response = await api.get('/employees/dashboard-test', {
          headers: {
            Authorization: `Bearer ${token}`,
            'x-tenant-subdomain': tenant.subdomain
          }
        })

        setEmployeeData(response.data)

      } catch (err) {
        setError(
          err.response?.data?.message ||
          err.message ||
          'Failed to load dashboard'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchDashboard()
  }, [tenant?.subdomain])

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem('employeeToken')

    navigate('/employee-login', {
      state: { tenant },
      replace: true
    })
  }

  // OPEN EMPLOYEE PROFILE
  const handleProfile = () => {
    navigate('/employee-profile', {
      state: {
        tenant,
        employee: employeeData?.employee || employeeData
      }
    })
  }

  // LOADING
  if (loading) {
    return (
      <div
        className="employee-dashboard-page"
        style={{
          '--company-primary': selectedTheme.primary,
          '--company-sidebar': selectedTheme.sidebar,
          '--company-background': selectedTheme.background
        }}
      >
        <div className="employee-dashboard-loading">
          <div className="employee-loader"></div>
          <h2>Loading Employee Dashboard...</h2>
        </div>
      </div>
    )
  }

  // ERROR
  if (error) {
    return (
      <div
        className="employee-dashboard-page"
        style={{
          '--company-primary': selectedTheme.primary,
          '--company-sidebar': selectedTheme.sidebar,
          '--company-background': selectedTheme.background
        }}
      >
        <div className="employee-dashboard-error">
          <h2>Unable to Load Dashboard</h2>
          <p>{error}</p>

          <button
            onClick={() =>
              navigate('/employee-login', {
                state: { tenant }
              })
            }
          >
            Back to Login
          </button>
        </div>
      </div>
    )
  }

  const employeeName =
    employeeData?.name ||
    employeeData?.employee?.name ||
    'Employee'

  const employeeId =
    employeeData?.employeeId ||
    employeeData?.employee?.employeeId ||
    'Not Available'

  const profileComplete =
    employeeData?.isProfileComplete ??
    employeeData?.employee?.isProfileComplete ??
    false

  return (
    <div
      className="employee-dashboard-page"
      style={{
        '--company-primary': selectedTheme.primary,
        '--company-sidebar': selectedTheme.sidebar,
        '--company-background': selectedTheme.background
      }}
    >

      {/* DASHBOARD NAVBAR */}

      <Navbar
        type="dashboard"
        companyName={tenant?.companyName || 'TenantOS'}
        userName={employeeName}
        role="Employee"
        onLogout={handleLogout}
      />

      {/* MAIN CONTENT */}

      <main className="employee-dashboard-content">

        {/* WELCOME SECTION */}

        <section className="employee-welcome-section">

          <div>
            <p className="employee-welcome-label">
              EMPLOYEE WORKSPACE
            </p>

            <h1>
              Welcome, {employeeName}!
            </h1>

            <p>
              Welcome to your company workspace.
              Stay connected and manage your work with TenantOS.
            </p>
          </div>

          <div className="employee-welcome-icon">
            <span>👋</span>
          </div>

        </section>

        {/* DASHBOARD TITLE */}

        <section className="employee-section-heading">
          <div>
            <h2>My Dashboard</h2>
            <p>Here is your employee account overview.</p>
          </div>
        </section>

        {/* INFORMATION CARDS */}

        <section className="employee-dashboard-cards">

          <div className="employee-info-card">

            <div className="employee-card-icon">
              <span>🪪</span>
            </div>

            <div>
              <p>Employee ID</p>
              <h3>{employeeId}</h3>
            </div>

          </div>

          <div className="employee-info-card">

            <div className="employee-card-icon">
              <span>👤</span>
            </div>

            <div>
              <p>Account Type</p>
              <h3>Employee</h3>
            </div>

          </div>

          <div className="employee-info-card">

            <div className="employee-card-icon">
              <span>✓</span>
            </div>

            <div>
              <p>Profile Status</p>

              <h3 className={
                profileComplete
                  ? 'profile-complete'
                  : 'profile-incomplete'
              }>
                {profileComplete ? 'Completed' : 'Incomplete'}
              </h3>
            </div>

          </div>

        </section>

        {/* COMPANY INFORMATION */}

        <section className="employee-company-section">

          <h2>Company Information</h2>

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

        {/* PROFILE STATUS MESSAGE */}

        <section className="employee-dashboard-notice">

          {profileComplete ? (
            <>
              <h3>Your profile is complete!</h3>
              <p>
                Your employee account is ready.
                You can continue using your company workspace.
              </p>
            </>
          ) : (
            <>
              <h3>Complete Your Profile</h3>
              <p>
                Your profile is not completed yet.
                Please complete your profile to continue.
              </p>

              <button
                onClick={() =>
                  navigate('/employee-complete-profile', {
                    state: {
                      tenant,
                      employee: employeeData?.employee || employeeData
                    }
                  })
                }
              >
                Complete Profile
              </button>
            </>
          )}

        </section>

        {/* MY PROFILE SECTION */}

        <section className="employee-profile-section">

          <div className="employee-profile-info">

            <div className="employee-profile-icon">
              👤
            </div>

            <div>
              <h2>My Profile</h2>

              <p>
                View and update your personal information.
              </p>
            </div>

          </div>

          <button
            className="employee-profile-button"
            onClick={handleProfile}
          >
            View Profile →
          </button>

        </section>

      </main>

    </div>
  )
}

export default EmployeeDashboard
