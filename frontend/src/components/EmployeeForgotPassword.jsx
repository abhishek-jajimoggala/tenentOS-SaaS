
import { useLocation, useNavigate } from 'react-router-dom'
import { useState } from 'react'

function EmployeeForgotPassword() {
  const location = useLocation()
  const navigate = useNavigate()

  const tenant =
    location.state?.tenant ||
    JSON.parse(localStorage.getItem('tenant') || 'null')

  const [step, setStep] = useState(1)

  const [employeeId, setEmployeeId] = useState('')
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const headers = {
    'Content-Type': 'application/json',
    'x-tenant-subdomain': tenant?.subdomain || ''
  }

  // STEP 1: Send OTP
  const handleSendOTP = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')

    if (!tenant?.subdomain) {
      setError('Company information missing. Enter your company URL again.')
      return
    }

    try {
      setLoading(true)

      const response = await fetch(
        'http://localhost:5000/api/employees/forgot-password',
        {
          method: 'POST',
          headers,
          body: JSON.stringify({
            employeeId: employeeId.trim(),
            email: email.trim().toLowerCase()
          })
        }
      )

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Unable to send OTP')
      }

      setStep(2)
      setMessage('OTP generated successfully. Check backend terminal.')

    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // STEP 2: Verify OTP
  const handleVerifyOTP = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')

    try {
      setLoading(true)

      const response = await fetch(
        'http://localhost:5000/api/employees/verify-forgot-password-otp',
        {
          method: 'POST',
          headers,
          body: JSON.stringify({
            email: email.trim().toLowerCase(),
            otp: otp.trim()
          })
        }
      )

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'OTP verification failed')
      }

      setStep(3)
      setMessage('OTP verified successfully. Set your new password.')

    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // STEP 3: Reset Password
  const handleResetPassword = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')

    if (newPassword.length < 8) {
      setError('Password must contain at least 8 characters.')
      return
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    try {
      setLoading(true)

      const response = await fetch(
        'http://localhost:5000/api/employees/reset-password',
        {
          method: 'POST',
          headers,
          body: JSON.stringify({
            email: email.trim().toLowerCase(),
            newPassword,
            confirmPassword
          })
        }
      )

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Password reset failed')
      }

      setMessage('Password reset successfully!')

      setTimeout(() => {
        navigate('/employee-login', {
          state: { tenant }
        })
      }, 1500)

    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const styles = {
    page: {
      minHeight: '100vh',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      background: '#000',
      color: '#fff',
      padding: '20px'
    },
    card: {
      width: '100%',
      maxWidth: '390px',
      padding: '25px 20px',
      border: '1px solid #333',
      borderRadius: '20px',
      background: '#050505'
    },
    heading: {
      textAlign: 'center',
      marginBottom: '8px'
    },
    subtitle: {
      textAlign: 'center',
      color: '#ccc',
      fontSize: '13px',
      marginBottom: '25px'
    },
    label: {
      display: 'block',
      marginBottom: '10px',
      marginTop: '16px',
      fontWeight: '600'
    },
    input: {
      width: '100%',
      padding: '12px 16px',
      border: '1px solid #333',
      borderRadius: '25px',
      background: '#000',
      color: '#fff',
      fontSize: '14px',
      boxSizing: 'border-box',
      outline: 'none'
    },
    button: {
      width: '100%',
      padding: '12px',
      marginTop: '20px',
      border: 'none',
      borderRadius: '25px',
      cursor: 'pointer',
      fontWeight: '600'
    },
    error: {
      color: '#ff6464',
      textAlign: 'center',
      fontSize: '13px',
      marginTop: '12px'
    },
    message: {
      color: '#65d98a',
      textAlign: 'center',
      fontSize: '13px',
      marginTop: '12px'
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>

        <h2 style={styles.heading}>TenantOS</h2>

        <h2 style={styles.heading}>
          {step === 1
            ? 'Forgot Password?'
            : step === 2
            ? 'OTP Verification'
            : 'Reset Password'}
        </h2>

        <p style={styles.subtitle}>
          {step === 1
            ? 'Reset your password to regain access to your account.'
            : step === 2
            ? 'Enter the 6-digit OTP sent to your email.'
            : 'Create a new password for your account.'}
        </p>

        {tenant && (
          <>
            <label style={styles.label}>Company Name</label>
            <input
              style={styles.input}
              value={tenant.companyName || ''}
              disabled
            />

            <label style={styles.label}>Tenant ID</label>
            <input
              style={styles.input}
              value={tenant.tenantId || ''}
              disabled
            />
          </>
        )}

        {step === 1 && (
          <form onSubmit={handleSendOTP}>

            <label style={styles.label}>Employee ID</label>
            <input
              style={styles.input}
              placeholder="Enter your Employee ID"
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              required
            />

            <label style={styles.label}>Registered Email</label>
            <input
              style={styles.input}
              type="email"
              placeholder="Enter your registered email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <button
              style={styles.button}
              type="submit"
              disabled={loading}
            >
              {loading ? 'Sending OTP...' : 'Send OTP'}
            </button>

          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleVerifyOTP}>

            <label style={styles.label}>Registered Email</label>
            <input
              style={styles.input}
              value={email}
              disabled
            />

            <label style={styles.label}>Enter OTP</label>
            <input
              style={styles.input}
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="Enter 6-digit OTP"
              value={otp}
              onChange={(e) =>
                setOtp(e.target.value.replace(/\D/g, ''))
              }
              required
            />

            <button
              style={styles.button}
              type="submit"
              disabled={loading}
            >
              {loading ? 'Verifying...' : 'Verify OTP'}
            </button>

          </form>
        )}

        {step === 3 && (
          <form onSubmit={handleResetPassword}>

            <label style={styles.label}>New Password</label>
            <input
              style={styles.input}
              type="password"
              placeholder="Enter new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />

            <label style={styles.label}>Confirm Password</label>
            <input
              style={styles.input}
              type="password"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />

            <button
              style={styles.button}
              type="submit"
              disabled={loading}
            >
              {loading ? 'Resetting...' : 'Reset Password'}
            </button>

          </form>
        )}

        {error && <p style={styles.error}>{error}</p>}
        {message && <p style={styles.message}>{message}</p>}

        <p style={{
          textAlign: 'center',
          fontSize: '12px',
          marginTop: '25px'
        }}>
          Remember your password?{' '}
          <span
            onClick={() =>
              navigate('/employee-login', { state: { tenant } })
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

export default EmployeeForgotPassword
