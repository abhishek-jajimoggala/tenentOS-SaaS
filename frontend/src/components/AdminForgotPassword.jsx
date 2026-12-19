
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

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

  const API_URL = 'http://localhost:5000/api/admin'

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
    <div className="employee-login-container">

      <div className="employee-login-card">

        <h2>TenantOS</h2>

        <h1>Admin Forgot Password</h1>

        <p>Reset your company admin account password</p>

        {tenant && (
          <div className="company-info">
            <h3>{tenant.companyName}</h3>
            <p>Tenant ID: {tenant.tenantId}</p>
          </div>
        )}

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

            <button type="submit" disabled={loading}>
              {loading ? 'Sending OTP...' : 'Send OTP'}
            </button>

          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleVerifyOTP}>

            <p>Enter the 6-digit OTP generated for your email.</p>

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

            <button type="submit" disabled={loading}>
              {loading ? 'Verifying...' : 'Verify OTP'}
            </button>

            <button
              type="button"
              className="back-button"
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

            <button type="submit" disabled={loading}>
              {loading ? 'Resetting...' : 'Reset Password'}
            </button>

          </form>
        )}

        {error && (
          <p className="error-message">{error}</p>
        )}

        {message && (
          <p style={{ color: 'green', marginTop: '12px' }}>
            {message}
          </p>
        )}

        <p>
          Remember your password?{' '}
          <span
            onClick={() =>
              navigate('/admin-login', {
                state: { tenant }
              })
            }
            style={{ color: '#3978ff', cursor: 'pointer' }}
          >
            Back to Login
          </span>
        </p>

      </div>

    </div>
  )
}

export default AdminForgotPassword
