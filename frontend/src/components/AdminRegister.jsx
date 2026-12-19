
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import '../css/AdminRegister.css'
import '../css/AuthBackground.css'
function AdminRegister() {
  const location = useLocation()
  const navigate = useNavigate()

  const tenant = location.state?.tenant

  const [fullName, setFullName] = useState('')
  const [companyName, setCompanyName] = useState(tenant?.companyName || '')
  const [email, setEmail] = useState('')
  const [mobileNumber, setMobileNumber] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleRegister = async (e) => {
    e.preventDefault()
    setError('')

    if (!tenant?.subdomain) {
      setError('Company information is missing. Please enter your company URL again.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (password.length < 8) {
      setError('Password must contain at least 8 characters')
      return
    }

    if (!/^[0-9]{10}$/.test(mobileNumber.trim())) {
      setError('Enter a valid 10-digit mobile number')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(
        'http://localhost:5000/api/admin/create',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-tenant-subdomain': tenant.subdomain
          },
          body: JSON.stringify({
            fullName: fullName.trim(),
            companyName: companyName.trim(),
            email: email.trim().toLowerCase(),
            mobileNumber: mobileNumber.trim(),
            password,
            confirmPassword
          })
        }
      )

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Admin registration failed')
      }

      alert('Admin registration successful! Please login.')

      navigate('/admin-login', {
        state: { tenant },
        replace: true
      })

    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="admin-register-container auth-background">

      <div className="admin-register-wrapper">

        {/* LEFT PANEL */}
        <div className="admin-register-left">

          <h1>Join TenantOS!</h1>

          <p>
            Create your company administrator account
            and manage your business operations from
            one secure platform.
          </p>

          <img
            src="/images/tenantos-admin-login-left-panel.png"
            alt="TenantOS business workspace"
          />

        </div>

        {/* RIGHT PANEL */}
        <div className="admin-register-right">

          <div className="admin-register-form">

            <h2>TenantOS</h2>

            <h3>Admin Registration</h3>

            <p className="admin-register-subtitle">
              Create your company admin account
            </p>

            {tenant && (
              <div className="admin-register-company">
                <h4>{tenant.companyName}</h4>
                <p>Tenant ID: {tenant.tenantId}</p>
              </div>
            )}

            <form onSubmit={handleRegister}>

              <label>Full Name</label>
              <input
                type="text"
                placeholder="Enter your full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />

              <label>Company Name</label>
              <input
                type="text"
                placeholder="Enter company name"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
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

              <label>Mobile Number</label>
              <input
                type="tel"
                placeholder="Enter 10-digit mobile number"
                value={mobileNumber}
                onChange={(e) =>
                  setMobileNumber(e.target.value.replace(/\D/g, '').slice(0, 10))
                }
                maxLength={10}
                required
              />

              <label>Password</label>
              <input
                type="password"
                placeholder="Create password (minimum 8 characters)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={8}
                required
              />

              <label>Confirm Password</label>
              <input
                type="password"
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />

              {error && (
                <p className="admin-register-error">{error}</p>
              )}

              <button
                type="submit"
                className="admin-register-btn"
                disabled={loading}
              >
                {loading ? 'Registering...' : 'Create Admin Account'}
              </button>

            </form>

            <div className="admin-register-links">
              Already have an account?{' '}
              <span
                onClick={() =>
                  navigate('/admin-login', { state: { tenant } })
                }
              >
                Login Here
              </span>
            </div>

            <button
              type="button"
              className="admin-register-back"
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

export default AdminRegister
