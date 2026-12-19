
import { useLocation, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import '../css/EmployeeLogin.css'
import '../css/AuthBackground.css'
function EmployeeLogin() {
  const location = useLocation()
  const navigate = useNavigate()

  const tenant = location.state?.tenant

  const [employeeId, setEmployeeId] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')

    if (!tenant?.subdomain) {
      setError('Company information is missing. Please enter your company URL again.')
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
      localStorage.setItem('tenant', JSON.stringify(tenant))

      if (data.nextStep === 'complete-profile') {
        navigate('/employee-complete-profile', {
          state: { tenant, employee: data.employee },
          replace: true
        })
      } else if (data.nextStep === 'dashboard') {
        navigate('/employee-dashboard', {
          state: { tenant, employee: data.employee },
          replace: true
        })
      } else {
        throw new Error('Invalid next step received from backend')
      }

    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="employee-login-container">
      <div className="employee-login-wrapper">

        <div className="employee-login-left">
          <h1>Welcome to Your Workspace!</h1>

          <p>
            Access your company workspace, manage your
            profile and stay connected with your team
            through TenantOS.
          </p>

          <img
            src="/images/tenantos-admin-login-left-panel.png"
            alt="TenantOS employee workspace"
          />
        </div>

        <div className="employee-login-right">
          <div className="employee-login-form">

            <h2>TenantOS</h2>

            <h1>Employee Login</h1>

            <p className="employee-login-subtitle">
              Sign in to access your company workspace
            </p>

            {tenant && (
              <div className="employee-login-company">
                <h3>{tenant.companyName}</h3>
                <p>Tenant ID: {tenant.tenantId}</p>
              </div>
            )}

            <form onSubmit={handleLogin}>
              <label>Employee ID</label>
              <input
                type="text"
                placeholder="Enter Employee ID"
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                required
              />

              <label>Email Address</label>
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <label>Password</label>
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <span
                className="employee-forgot-link"
                onClick={() =>
                  navigate('/forgot-password', { state: { tenant } })
                }
              >
                Forgot Password?
              </span>

              {error && (
                <p className="employee-login-error">{error}</p>
              )}

              <button
                type="submit"
                className="employee-login-btn"
                disabled={loading}
              >
                {loading ? 'Logging in...' : 'Login'}
              </button>
            </form>

            <div className="employee-login-links">
              New Employee?{' '}
              <span
                onClick={() =>
                  navigate('/employee-register', { state: { tenant } })
                }
              >
                Register Here
              </span>
            </div>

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
