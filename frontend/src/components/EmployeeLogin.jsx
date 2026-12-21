
import { useLocation, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'

import '../css/EmployeeLogin.css'
import '../css/AuthBackground.css'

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

// GET SAVED TENANT DETAILS
function getStoredTenant() {
  try {
    return JSON.parse(localStorage.getItem('tenant') || 'null')
  } catch {
    return null
  }
}

function EmployeeLogin() {
  const location = useLocation()
  const navigate = useNavigate()

  // Location state first, localStorage fallback
  const tenant = location.state?.tenant || getStoredTenant()

  const [employeeId, setEmployeeId] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const [companyTheme, setCompanyTheme] = useState('blue')

  // SAVE TENANT DETAILS
  useEffect(() => {
    if (location.state?.tenant) {
      localStorage.setItem(
        'tenant',
        JSON.stringify(location.state.tenant)
      )
    }
  }, [location.state?.tenant])

  // FETCH COMPANY THEME
  useEffect(() => {
    const fetchCompanyTheme = async () => {
      if (!tenant?.subdomain) {
        setCompanyTheme('blue')
        return
      }

      try {
        const response = await fetch(
          `http://localhost:5000/api/tenants/theme/${tenant.subdomain}`
        )

        const data = await response.json()

        if (response.ok && data.success) {
          const savedTheme = data.theme || 'blue'

          if (themeColors[savedTheme]) {
            setCompanyTheme(savedTheme)
          } else {
            setCompanyTheme('blue')
          }
        }
      } catch (err) {
        console.error('Employee Login Theme Error:', err)
      }
    }

    fetchCompanyTheme()
  }, [tenant?.subdomain])

  const selectedTheme =
    themeColors[companyTheme] || themeColors.blue

  // EMPLOYEE LOGIN
  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')

    if (!tenant?.subdomain) {
      setError(
        'Company information is missing. Please enter your company URL again.'
      )
      return
    }

    setLoading(true)

    try {
      const response = await fetch(
        'http://localhost:5000/api/employees/login',
        {
          method: 'POST',

          headers: {
            'Content-Type': 'application/json',
            'x-tenant-subdomain': tenant.subdomain
          },

          body: JSON.stringify({
            employeeId: employeeId.trim(),
            username: email.trim().toLowerCase(),
            password
          })
        }
      )

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Login failed')
      }

      if (!data.token || !data.employee) {
        throw new Error('Invalid login response from backend')
      }

      localStorage.setItem('employeeToken', data.token)

      localStorage.setItem(
        'employee',
        JSON.stringify(data.employee)
      )

      localStorage.setItem(
        'tenant',
        JSON.stringify(tenant)
      )

      if (data.nextStep === 'complete-profile') {
        navigate('/employee-complete-profile', {
          state: {
            tenant,
            employee: data.employee
          },
          replace: true
        })

      } else if (data.nextStep === 'dashboard') {
        navigate('/employee-dashboard', {
          state: {
            tenant,
            employee: data.employee
          },
          replace: true
        })

      } else {
        throw new Error(
          'Invalid next step received from backend'
        )
      }

    } catch (err) {
      setError(err.message)

    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="employee-login-container auth-background"
      style={{
        '--company-primary': selectedTheme.primary,
        '--company-sidebar': selectedTheme.sidebar,
        '--company-background': selectedTheme.background
      }}
    >

      {/* LOGIN CONTENT */}

      <div className="employee-login-wrapper">

        {/* LEFT IMAGE PANEL */}

        <div className="employee-login-left">

          <div className="employee-login-left-content">

            <h2>TenantOS</h2>

            <h1>Welcome to Your Workspace!</h1>

            <p>
              Access your company workspace, manage your
              profile and stay connected with your team
              through TenantOS.
            </p>

            <div className="employee-login-caption">
              Work Together. Grow Together.
            </div>

          </div>

        </div>

        {/* RIGHT LOGIN PANEL */}

        <div className="employee-login-right">

          <div className="employee-login-form">

            <h2>TenantOS</h2>

            <h1>Employee Login</h1>

            <p className="employee-login-subtitle">
              Sign in to access your company workspace
            </p>

            {/* COMPANY INFORMATION */}

            {tenant && (
              <div className="employee-login-company">

                <h3>{tenant.companyName}</h3>

                <p>
                  Tenant ID: {tenant.tenantId}
                </p>

              </div>
            )}

            {/* LOGIN FORM */}

            <form onSubmit={handleLogin}>

              <label>Employee ID</label>

              <input
                type="text"
                placeholder="Enter Employee ID"
                value={employeeId}
                onChange={(e) =>
                  setEmployeeId(e.target.value)
                }
                required
              />

              <label>Email Address</label>

              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) =>
                  setEmail(e.target.value)
                }
                required
              />

              <label>Password</label>

              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) =>
                  setPassword(e.target.value)
                }
                required
              />

              {/* FORGOT PASSWORD */}

              <span
                className="employee-forgot-link"
                onClick={() =>
                  navigate('/forgot-password', {
                    state: { tenant }
                  })
                }
              >
                Forgot Password?
              </span>

              {/* ERROR MESSAGE */}

              {error && (
                <p className="employee-login-error">
                  {error}
                </p>
              )}

              {/* LOGIN BUTTON */}

              <button
                type="submit"
                className="employee-login-btn"
                disabled={loading}
              >
                {loading
                  ? 'Logging in...'
                  : 'Login'}
              </button>

            </form>

            {/* REGISTRATION LINK */}

            <div className="employee-login-links">

              New Employee?{' '}

              <span
                onClick={() =>
                  navigate('/employee-register', {
                    state: { tenant }
                  })
                }
              >
                Register Here
              </span>

            </div>

            {/* BACK TO HOME */}

            <button
              type="button"
              className="employee-login-back"
              onClick={() => navigate('/')}
            >
              ← Back to Home
            </button>

          </div>

        </div>

      </div>

    </div>
  )
}

export default EmployeeLogin
