
import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

import '../css/AdminRegister.css'
import '../css/AuthBackground.css'

const themes = {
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

function getStoredTenant() {
  try {
    return JSON.parse(localStorage.getItem('tenant') || 'null')
  } catch {
    return null
  }
}

function AdminRegister() {
  const location = useLocation()
  const navigate = useNavigate()

  const tenant = location.state?.tenant || getStoredTenant()

  const [fullName, setFullName] = useState('')
  const [companyName, setCompanyName] = useState(
    tenant?.companyName || ''
  )
  const [email, setEmail] = useState('')
  const [mobileNumber, setMobileNumber] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [companyTheme, setCompanyTheme] = useState('blue')

  // Registration status
  const [checkingStatus, setCheckingStatus] = useState(true)
  const [adminRegistered, setAdminRegistered] = useState(false)

  // Save tenant
  useEffect(() => {
    if (location.state?.tenant) {
      localStorage.setItem(
        'tenant',
        JSON.stringify(location.state.tenant)
      )
    }
  }, [location.state?.tenant])

  // Fetch saved company theme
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

        if (response.ok && data.success && themes[data.theme]) {
          setCompanyTheme(data.theme)
        } else {
          setCompanyTheme('blue')
        }
      } catch (err) {
        console.error('Admin Register Theme Error:', err)
        setCompanyTheme('blue')
      }
    }

    fetchCompanyTheme()
  }, [tenant?.subdomain])

  // Check Admin Registration Status
  useEffect(() => {
    const checkRegistrationStatus = async () => {
      if (!tenant?.subdomain) {
        setError(
          'Company information is missing. Please enter your company URL again.'
        )
        setCheckingStatus(false)
        return
      }

      setCheckingStatus(true)
      setError('')

      try {
        const response = await fetch(
          'http://localhost:5000/api/admin/registration-status',
          {
            method: 'GET',
            headers: {
              'x-tenant-subdomain': tenant.subdomain
            }
          }
        )

        const data = await response.json()

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || 'Unable to check registration status'
          )
        }

        setAdminRegistered(data.isRegistered === true)
      } catch (err) {
        console.error('Admin Registration Status Error:', err)
        setError(err.message)
      } finally {
        setCheckingStatus(false)
      }
    }

    checkRegistrationStatus()
  }, [tenant?.subdomain])

  const selectedTheme = themes[companyTheme] || themes.blue

  // Admin Registration
  const handleRegister = async (e) => {
    e.preventDefault()
    setError('')

    if (!tenant?.subdomain) {
      setError(
        'Company information is missing. Please enter your company URL again.'
      )
      return
    }

    if (adminRegistered) {
      setError('Admin is already registered for this company.')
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

      setAdminRegistered(true)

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
    <div
      className="admin-register-container auth-background"
      style={{
        '--company-primary': selectedTheme.primary,
        '--company-sidebar': selectedTheme.sidebar,
        '--company-background': selectedTheme.background
      }}
    >
      <div className="admin-register-wrapper">

        {/* LEFT IMAGE PANEL */}
        <div
          className="admin-register-left"
          style={{
            backgroundImage: `
              linear-gradient(
                135deg,
                ${selectedTheme.sidebar}E6,
                ${selectedTheme.primary}99
              ),
              url('/com-disc.jpg')
            `,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat'
          }}
        >
          <div className="admin-register-left-content">
            <h2>TenantOS</h2>

            <h1>Join TenantOS!</h1>

            <p>
              Create your company administrator account
              and manage your business operations from
              one secure platform.
            </p>

            <div className="admin-register-caption">
              Manage Your Company. Grow Together.
            </div>
          </div>
        </div>

        {/* RIGHT REGISTRATION PANEL */}
        <div className="admin-register-right">
          <div className="admin-register-form">

            <h2 style={{ color: selectedTheme.primary }}>
              TenantOS
            </h2>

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

            {/* Checking Registration Status */}
            {checkingStatus ? (
              <p>
                Checking Admin registration status...
              </p>
            ) : adminRegistered ? (

              /* Admin Already Registered */
              <div className="admin-register-already">
                <h3 style={{ color: selectedTheme.primary }}>
                  Admin Already Registered!
                </h3>

                <p>
                  An administrator account already exists
                  for this company.
                </p>

                <p>
                  New Admin registration is currently
                  unavailable.
                </p>

                <button
                  type="button"
                  className="admin-register-btn"
                  style={{ background: selectedTheme.primary }}
                  onClick={() =>
                    navigate('/admin-login', {
                      state: { tenant }
                    })
                  }
                >
                  Go to Admin Login
                </button>
              </div>

            ) : (

              /* Admin Registration Form */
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
                    setMobileNumber(
                      e.target.value.replace(/\D/g, '').slice(0, 10)
                    )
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
                  <p className="admin-register-error">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="admin-register-btn"
                  style={{ background: selectedTheme.primary }}
                  disabled={loading || checkingStatus}
                >
                  {loading ? 'Registering...' : 'Create Admin Account'}
                </button>
              </form>
            )}

            {!adminRegistered && (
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
            )}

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
