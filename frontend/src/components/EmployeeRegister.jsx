
import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import '../css/EmployeeRegister.css'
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

function EmployeeRegister() {
  const location = useLocation()
  const navigate = useNavigate()

  const tenant = location.state?.tenant

  const [email, setEmail] = useState('')
  const [mobile, setMobile] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const [companyTheme, setCompanyTheme] = useState('blue')

  // Fetch Company Theme
  useEffect(() => {
    const fetchCompanyTheme = async () => {
      if (!tenant?.subdomain) return

      try {
        const response = await fetch(
          `http://localhost:5000/api/tenants/theme/${tenant.subdomain}`
        )

        const data = await response.json()

        if (response.ok && data.success) {
          setCompanyTheme(data.theme || 'blue')
        }

      } catch (err) {
        console.error('Company Theme Error:', err)
      }
    }

    fetchCompanyTheme()
  }, [tenant?.subdomain])

  const selectedTheme =
    themeColors[companyTheme] || themeColors.blue

  // Employee Registration
  const handleRegister = async (e) => {
    e.preventDefault()
    setError('')

    if (!tenant || !tenant.subdomain) {
      setError(
        'Company information is missing. Please enter your company URL again.'
      )
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters')
      return
    }

    if (!/^[0-9]{10}$/.test(mobile)) {
      setError('Enter a valid 10-digit mobile number')
      return
    }

    setLoading(true)

    const headers = {
      'Content-Type': 'application/json',
      'x-tenant-subdomain': tenant.subdomain
    }

    try {
      // Step 1: Register Employee
      const registerResponse = await fetch(
        'http://localhost:5000/api/employees/register',
        {
          method: 'POST',
          headers,
          body: JSON.stringify({
            email: email.trim().toLowerCase(),
            mobile: mobile.trim(),
            password,
            confirmPassword
          })
        }
      )

      const registerData = await registerResponse.json()

      if (!registerResponse.ok) {
        throw new Error(
          registerData.message || 'Employee registration failed'
        )
      }

      // Step 2: Generate Registration OTP
      const otpResponse = await fetch(
        'http://localhost:5000/api/employees/generate-otp',
        {
          method: 'POST',
          headers,
          body: JSON.stringify({
            email: email.trim().toLowerCase()
          })
        }
      )

      const otpData = await otpResponse.json()

      if (!otpResponse.ok) {
        throw new Error(
          otpData.message ||
          'Registration completed, but OTP generation failed'
        )
      }

      // Step 3: Navigate to OTP Page
      navigate('/employee-otp', {
        state: {
          tenant,
          email: email.trim().toLowerCase()
        }
      })

    } catch (err) {
      setError(err.message)

    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="employee-register-container auth-background"
      style={{
        '--company-primary': selectedTheme.primary,
        '--company-sidebar': selectedTheme.sidebar,
        '--company-background': selectedTheme.background
      }}
    >

      <div className="employee-register-wrapper">

        {/* LEFT PANEL */}

        <div
          className="employee-register-left"
          style={{
            backgroundImage: `
              linear-gradient(
                135deg,
                ${selectedTheme.sidebar}CC,
                rgba(67, 56, 202, 0.55)
              ),
              url('/com-disc.jpg')
            `,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat'
          }}
        >

          <div className="employee-register-left-content">

            <div className="employee-register-brand">
              TenantOS
            </div>

            <h1>
              Join Your Team!
            </h1>

            <p>
              Create your employee account and connect
              with your company workspace.
            </p>

            <div className="employee-register-caption">
              Work Together. Grow Together.
            </div>

          </div>

        </div>

        {/* RIGHT PANEL */}

        <div className="employee-register-right">

          <div className="employee-register-form">

            <h2 style={{ color: selectedTheme.primary }}>
              Employee Registration
            </h2>

            <p className="employee-register-subtitle">
              Create your company employee account
            </p>

            {/* COMPANY INFORMATION */}

            {tenant && (
              <div className="employee-register-company">
                <h3>{tenant.companyName}</h3>
                <p>Tenant ID: {tenant.tenantId}</p>
              </div>
            )}

            {/* REGISTRATION FORM */}

            <form onSubmit={handleRegister}>

              <label>Tenant ID</label>

              <input
                type="text"
                value={tenant?.tenantId || ''}
                placeholder="Tenant ID"
                readOnly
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
                placeholder="Enter mobile number"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                pattern="[0-9]{10}"
                maxLength={10}
                required
              />

              <label>Password</label>

              <input
                type="password"
                placeholder="Create password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={8}
                required
              />

              <label>Confirm Password</label>

              <input
                type="password"
                placeholder="Confirm password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                minLength={8}
                required
              />

              {/* ERROR MESSAGE */}

              {error && (
                <p className="employee-register-error">
                  {error}
                </p>
              )}

              {/* REGISTER BUTTON */}

              <button
                type="submit"
                className="employee-register-btn"
                style={{
                  background: selectedTheme.primary
                }}
                disabled={loading}
              >
                {loading ? 'Registering...' : 'Register'}
              </button>

            </form>

            {/* LOGIN LINK */}

            <div className="employee-register-links">

              <p>
                Already registered?{' '}
                <span
                  onClick={() =>
                    navigate('/employee-login', {
                      state: { tenant }
                    })
                  }
                >
                  Login
                </span>
              </p>

            </div>

            {/* BACK BUTTON */}

            <button
              type="button"
              className="employee-register-back"
              onClick={() =>
                navigate('/employee-login', {
                  state: { tenant }
                })
              }
            >
              ← Back to Login
            </button>

          </div>

        </div>

      </div>

    </div>
  )
}

export default EmployeeRegister
