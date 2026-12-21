
import { useLocation, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'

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

  const [companyTheme, setCompanyTheme] = useState('blue')

  // FETCH COMPANY THEME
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
        console.error('Employee Forgot Password Theme Error:', err)
      }
    }

    fetchCompanyTheme()
  }, [tenant?.subdomain])

  const selectedTheme =
    themeColors[companyTheme] || themeColors.blue

  // API HEADERS
  const headers = {
    'Content-Type': 'application/json',
    'x-tenant-subdomain': tenant?.subdomain || ''
  }

  // STEP 1: SEND OTP
  const handleSendOTP = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')

    if (!tenant?.subdomain) {
      setError(
        'Company information missing. Enter your company URL again.'
      )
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
      setMessage(
        'OTP generated successfully. Check backend terminal.'
      )

    } catch (err) {
      setError(err.message)

    } finally {
      setLoading(false)
    }
  }

  // STEP 2: VERIFY OTP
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
      setMessage(
        'OTP verified successfully. Set your new password.'
      )

    } catch (err) {
      setError(err.message)

    } finally {
      setLoading(false)
    }
  }

  // STEP 3: RESET PASSWORD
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

  // THEME STYLES
  const styles = {
    page: {
      minHeight: '100vh',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      background: 'var(--company-background)',
      color: '#1e293b',
      padding: '20px',
      fontFamily: 'Arial, sans-serif',
      boxSizing: 'border-box'
    },

    card: {
      width: '100%',
      maxWidth: '420px',
      padding: '35px 28px',
      border: '1px solid var(--company-primary)',
      borderRadius: '20px',
      background: '#ffffff',
      boxShadow: '0 15px 45px rgba(35, 35, 90, 0.12)',
      boxSizing: 'border-box'
    },

    heading: {
      textAlign: 'center',
      marginBottom: '12px',
      color: 'var(--company-primary)'
    },

    subtitle: {
      textAlign: 'center',
      color: '#77749a',
      fontSize: '13px',
      lineHeight: '1.6',
      marginBottom: '25px'
    },

    label: {
      display: 'block',
      marginBottom: '8px',
      marginTop: '16px',
      fontWeight: '600',
      fontSize: '13px',
      color: '#37336b'
    },

    input: {
      width: '100%',
      padding: '12px 14px',
      border: '1px solid #dedbff',
      borderRadius: '9px',
      background: '#f8f7ff',
      color: '#25204f',
      fontSize: '14px',
      boxSizing: 'border-box',
      outline: 'none'
    },

    button: {
      width: '100%',
      padding: '13px',
      marginTop: '22px',
      border: 'none',
      borderRadius: '9px',
      background: 'var(--company-primary)',
      color: '#ffffff',
      cursor: 'pointer',
      fontWeight: '600',
      fontSize: '14px'
    },

    error: {
      color: '#dc2626',
      textAlign: 'center',
      fontSize: '13px',
      marginTop: '15px'
    },

    message: {
      color: '#16a34a',
      textAlign: 'center',
      fontSize: '13px',
      marginTop: '15px'
    },

    companyInfo: {
      padding: '12px',
      marginBottom: '20px',
      background: 'var(--company-background)',
      border: '1px solid var(--company-primary)',
      borderRadius: '9px'
    },

    backLink: {
      color: 'var(--company-primary)',
      cursor: 'pointer',
      fontWeight: '600'
    }
  }

  
return (
  <div
    style={{
      ...styles.page,
      '--company-primary': selectedTheme.primary,
      '--company-sidebar': selectedTheme.sidebar,
      '--company-background': selectedTheme.background
    }}
  >

    {/* LEFT CONTENT + IMAGE */}

    <div style={styles.leftPanel}>

      <h2 style={{ fontSize: '28px', marginBottom: '20px' }}>
        TenantOS
      </h2>

      <h1 style={{
        fontSize: '38px',
        lineHeight: '1.3',
        marginBottom: '20px'
      }}>
        Secure Your Account!
      </h1>

      <p style={{
        fontSize: '16px',
        lineHeight: '1.8',
        color: '#e0e7ff',
        maxWidth: '450px'
      }}>
        Forgot your password? Don't worry.
        Verify your identity and securely reset
        your password to access your company workspace.
      </p>

      <h3 style={{ marginTop: '25px' }}>
        Secure Access. Better Work. Together.
      </h3>

    </div>

    {/* RIGHT FORGOT PASSWORD FORM */}

    <div style={styles.card}>

      <h2 style={styles.heading}>
        TenantOS
      </h2>

      <h2 style={{
        ...styles.heading,
        color: '#1e1b4b'
      }}>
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
        <div style={styles.companyInfo}>

          <label style={{ ...styles.label, marginTop: 0 }}>
            Company Name
          </label>

          <input
            style={styles.input}
            value={tenant.companyName || ''}
            disabled
          />

          <label style={styles.label}>
            Tenant ID
          </label>

          <input
            style={styles.input}
            value={tenant.tenantId || ''}
            disabled
          />

        </div>
      )}

      {/* STEP 1 */}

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

      {/* STEP 2 */}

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

      {/* STEP 3 */}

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
        marginTop: '25px',
        color: '#77749a'
      }}>
        Remember your password?{' '}

        <span
          onClick={() =>
            navigate('/employee-login', {
              state: { tenant }
            })
          }
          style={styles.backLink}
        >
          Back to Login
        </span>
      </p>

    </div>

  </div>
)

}

export default EmployeeForgotPassword
