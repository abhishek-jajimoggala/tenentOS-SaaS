
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './SuperAdminLogin.css'

function SuperAdminLogin() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')

    try {
      setLoading(true)

      const response = await fetch(
        'http://localhost:5000/api/super-admin/login',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email: email.trim().toLowerCase(),
            password
          })
        }
      )

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Login failed')
      }

      if (!data.token || !data.superAdmin) {
        throw new Error('Invalid login response from backend')
      }

      // Save JWT token
      localStorage.setItem(
        'superAdminToken',
        data.token
      )

      // Save Super Admin details
      localStorage.setItem(
        'superAdmin',
        JSON.stringify(data.superAdmin)
      )

      // Navigate to Super Admin Dashboard
      navigate('/super-admin-dashboard', {
        replace: true
      })

    } catch (err) {
      setError(err.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="super-login-page">

      {/* Navbar */}
      <div className="super-login-navbar">

        <div className="super-brand">
          <div className="super-brand-logo">≋</div>
          <span>TenantOS</span>
        </div>

        <span className="super-badge">
          Platform Admin
        </span>

      </div>

      {/* Login Form */}
      <div className="super-login-wrapper">

        <div className="super-login-card">

          <div className="super-crown">♛</div>

          <h1>Super Admin Login</h1>

          <p className="super-description">
            Manage and monitor your TenantOS platform.
          </p>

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
              <p className="super-error">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>

          </form>

          <div className="super-back">
            <span onClick={() => navigate('/')}>
              ← Back to Home
            </span>
          </div>

        </div>

      </div>

      {/* Footer */}
      <footer className="super-footer">
        © 2026 TenantOS · Secure Workforce Management
      </footer>

    </div>
  )
}

export default SuperAdminLogin
