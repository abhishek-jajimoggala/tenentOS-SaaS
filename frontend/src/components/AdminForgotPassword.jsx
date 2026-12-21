
import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import '../css/EmployeeLogin.css'
import '../css/AuthBackground.css'

function AdminForgotPassword() {
  const location = useLocation()
  const navigate = useNavigate()

  const tenant =
    location.state?.tenant ||
    JSON.parse(localStorage.getItem('tenant') || 'null')

  const [step, setStep] = useState(1)

  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const [companyTheme, setCompanyTheme] = useState('blue')

  const API_URL = 'http://localhost:5000/api/admin'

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

  // Fetch Company Theme
  useEffect(() => {
    const fetchTheme = async () => {
      if (!tenant?.subdomain) return

      try {
        const response = await fetch(
          `http://localhost:5000/api/tenants/theme/${tenant.subdomain}`
        )

        const data = await response.json()

        if (response.ok && data.success && data.theme) {
          setCompanyTheme(data.theme)
        }
      } catch (err) {
        console.log('Theme loading error:', err)
      }
    }

    fetchTheme()
  }, [tenant?.subdomain])

  const selectedTheme =
    themeColors[companyTheme] || themeColors.blue

  // Common API request
  const apiRequest = async (endpoint, body) => {
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-tenant-subdomain': tenant.subdomain
      },
      body: JSON.stringify(body)
    })

    const data = await response.json()

    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Something went wrong')
    }

    return data
  }

  // Step 1: Send OTP
  const handleSendOTP = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')

    if (!tenant?.subdomain) {
      setError('Company information is missing. Please select your company again.')
      return
    }

    setLoading(true)

    try {
      const data = await apiRequest('/forgot-password', {
        email: email.trim().toLowerCase()
      })

      setMessage(data.message)
      setStep(2)

    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // Step 2: Verify OTP
  const handleVerifyOTP = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')

    if (!/^\d{6}$/.test(otp)) {
      setError('Please enter a valid 6-digit OTP')
      return
    }

    setLoading(true)

    try {
      const data = await apiRequest(
        '/verify-forgot-password-otp',
        {
          email: email.trim().toLowerCase(),
          otp
        }
      )

      setMessage(data.message)
      setStep(3)

    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // Step 3: Reset Password
  const handleResetPassword = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')

    if (newPassword.length < 8) {
      setError('Password must contain at least 8 characters')
      return
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    setLoading(true)

    try {
      const data = await apiRequest('/reset-password', {
        email: email.trim().toLowerCase(),
        newPassword,
        confirmPassword
      })

      setMessage(data.message)

      setTimeout(() => {
        navigate('/admin-login', {
          state: { tenant },
          replace: true
        })
      }, 1500)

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

      <div className="employee-login-wrapper">

        {/* LEFT PANEL */}

        <div className="employee-login-left">

          <h2>TenantOS</h2>

          <h1>Secure Your Account!</h1>

          <p>
            Reset your password securely and regain access
            to your company workspace.
          </p>

          <div className="employee-login-caption">
            Your Security. Our Priority.
          </div>

        </div>

        {/* RIGHT PANEL */}

        <div className="employee-login-right">

          <div className="employee-login-form">

            <h2>TenantOS</h2>

            <h1>Admin Forgot Password</h1>

            <p className="employee-login-subtitle">
              Reset your company admin account password
            </p>

            {tenant && (
              <div className="employee-login-company">
                <h3>{tenant.companyName}</h3>
                <p>Tenant ID: {tenant.tenantId}</p>
              </div>
            )}

            {/* STEP 1 */}

            {step === 1 && (
              <form onSubmit={handleSendOTP}>

                <label>Registered Email Address</label>

                <input
                  type="email"
                  placeholder="Enter your registered email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />

                <button
                  type="submit"
                  className="employee-login-btn"
                  disabled={loading}
                >
                  {loading ? 'Sending OTP...' : 'Send OTP'}
                </button>

              </form>
            )}

            {/* STEP 2 */}

            {step === 2 && (
              <form onSubmit={handleVerifyOTP}>

                <p className="employee-login-subtitle">
                  Enter the 6-digit OTP generated for your email.
                </p>

                <label>Enter OTP</label>

                <input
                  type="text"
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(e) =>
                    setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))
                  }
                  maxLength={6}
                  required
                />

                <button
                  type="submit"
                  className="employee-login-btn"
                  disabled={loading}
                >
                  {loading ? 'Verifying...' : 'Verify OTP'}
                </button>

                <button
                  type="button"
                  className="employee-login-back"
                  onClick={() => {
                    setStep(1)
                    setOtp('')
                    setError('')
                    setMessage('')
                  }}
                >
                  Change Email
                </button>

              </form>
            )}

            {/* STEP 3 */}

            {step === 3 && (
              <form onSubmit={handleResetPassword}>

                <label>New Password</label>

                <input
                  type="password"
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  minLength={8}
                  required
                />

                <label>Confirm New Password</label>

                <input
                  type="password"
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  minLength={8}
                  required
                />

                <button
                  type="submit"
                  className="employee-login-btn"
                  disabled={loading}
                >
                  {loading ? 'Resetting...' : 'Reset Password'}
                </button>

              </form>
            )}

            {error && (
              <p className="employee-login-error">
                {error}
              </p>
            )}

            {message && (
              <p style={{
                color: 'green',
                marginTop: '12px',
                fontSize: '13px'
              }}>
                {message}
              </p>
            )}

            <div className="employee-login-links">
              Remember your password?{' '}

              <span
                onClick={() =>
                  navigate('/admin-login', {
                    state: { tenant }
                  })
                }
              >
                Back to Login
              </span>
            </div>

          </div>

        </div>

      </div>

    </div>
  )
}

export default AdminForgotPassword
