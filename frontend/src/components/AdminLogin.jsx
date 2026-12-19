
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import '../css/AdminLogin.css'
import '../css/AuthBackground.css'

function AdminLogin() {
  const location = useLocation()
  const navigate = useNavigate()

  const tenant = location.state?.tenant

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
        'http://localhost:5000/api/admin/login',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-tenant-subdomain': tenant.subdomain
          },
          body: JSON.stringify({
            email: email.trim().toLowerCase(),
            password
          })
        }
      )

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Admin login failed')
      }

      if (!data.token || !data.admin) {
        throw new Error('Invalid login response from backend')
      }

      localStorage.setItem('adminToken', data.token)
      localStorage.setItem('admin', JSON.stringify(data.admin))
      localStorage.setItem('tenant', JSON.stringify(tenant))

      navigate('/admin-dashboard', {
        state: {
          tenant,
          admin: data.admin
        },
        replace: true
      })

    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="admin-login-container">

      <div className="admin-login-wrapper">

        {/* LEFT PANEL */}
        <div className="admin-login-left">

          <div className="admin-login-brand">
            TenantOS
          </div>

          <h1>Welcome Back, Admin!</h1>

          <p>
            Manage your company, employees and business
            operations from one secure workspace.
          </p>

        </div>

        {/* RIGHT PANEL */}
        <div className="admin-login-right">

          <div className="admin-login-form">

            <h2>Admin Login</h2>

            <p className="admin-login-subtitle">
              Sign in to access your company dashboard
            </p>

            {tenant && (
              <div className="admin-login-company">
                <h3>{tenant.companyName}</h3>
                <p>Tenant ID: {tenant.tenantId}</p>
              </div>
            )}

            <form onSubmit={handleLogin}>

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

              {error && (
                <p className="admin-login-error">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="admin-login-btn"
                disabled={loading}
              >
                {loading ? 'Logging in...' : 'Login'}
              </button>

            </form>

            <div className="admin-login-links">

              <p>
                New Admin?{' '}
                <span
                  onClick={() =>
                    navigate('/admin-register', {
                      state: { tenant }
                    })
                  }
                >
                  Register Here
                </span>
              </p>

              <p style={{ marginTop: '15px' }}>
                <span
                  onClick={() =>
                    navigate('/admin-forgot-password', {
                      state: { tenant }
                    })
                  }
                >
                  Forgot Password?
                </span>
              </p>

            </div>

            <button
              type="button"
              className="admin-login-back"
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

export default AdminLogin
