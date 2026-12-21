
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import '../css/EmployeeOTP.css'
import '../css/AuthBackground.css'

function EmployeeOTP() {
  const location = useLocation()
  const navigate = useNavigate()

  const tenant = location.state?.tenant
  const email = location.state?.email

  const allowedThemes = [
    'blue', 'red', 'purple', 'green',
    'orange', 'teal', 'dark'
  ]

  const theme = allowedThemes.includes(tenant?.theme)
    ? tenant.theme
    : 'blue'

  const [otp, setOtp] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [employeeId, setEmployeeId] = useState('')
  const [copied, setCopied] = useState(false)

  const handleVerify = async (e) => {
    e.preventDefault()
    setError('')
    setCopied(false)

    if (!tenant?.subdomain || !email) {
      setError('Registration information is missing. Please register again.')
      return
    }

    if (!/^[0-9]{6}$/.test(otp)) {
      setError('Please enter a valid 6-digit OTP')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(
        'http://localhost:5000/api/employees/verify-otp',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-tenant-subdomain': tenant.subdomain
          },
          body: JSON.stringify({ email, otp })
        }
      )

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'OTP verification failed')
      }

      const generatedEmployeeId = data.employee?.employeeId

      if (!generatedEmployeeId) {
        throw new Error('Employee ID was not received from the server.')
      }

      setEmployeeId(generatedEmployeeId)

    } catch (err) {
      setError(err.message || 'OTP verification failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleCopyEmployeeId = async () => {
    try {
      await navigator.clipboard.writeText(employeeId)
      setCopied(true)
    } catch {
      setError('Unable to copy Employee ID. Please copy it manually.')
    }
  }

  // Registration Success Screen
  if (employeeId) {
    return (
      <div className={`employee-otp-container auth-background theme-${theme}`}>
        <div className="employee-otp-card employee-otp-success-card">

          <div className="otp-brand">
            <div className="otp-brand-icon">T</div>
            <span>TenantOS</span>
          </div>

          <div className="otp-success-icon">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12.5l4.5 4.5L19 7" />
            </svg>
          </div>

          <div className="otp-success-heading">
            <span className="otp-success-label">ACCOUNT CREATED</span>
            <h1>Registration Successful!</h1>
            <p>Your email has been verified and your employee account is ready.</p>
          </div>

          <div className="otp-company-summary">
            <span className="otp-company-caption">COMPANY</span>
            <h3>{tenant?.companyName || 'Your Company'}</h3>
            <p>Your registration is complete.</p>
          </div>

          <div className="otp-employee-id-box">
            <div className="otp-id-heading">
              <span>Your Employee ID</span>
              <span className="otp-id-badge">GENERATED</span>
            </div>

            <div className="otp-id-value">{employeeId}</div>

            <p>Save this ID. You will need it to log in.</p>

            <button
              type="button"
              className="otp-copy-btn"
              onClick={handleCopyEmployeeId}
            >
              {copied ? '✓ Copied Successfully' : '▢ Copy Employee ID'}
            </button>
          </div>

          <button
            type="button"
            className="employee-otp-btn"
            onClick={() =>
              navigate('/employee-login', { state: { tenant } })
            }
          >
            Continue to Login
            <span>→</span>
          </button>

          <p className="otp-success-footer">
            Welcome to {tenant?.companyName || 'TenantOS'}!
          </p>

        </div>
      </div>
    )
  }

  // OTP Verification Screen
  return (
    <div className={`employee-otp-container auth-background theme-${theme}`}>
      <div className="employee-otp-card">

        <div className="otp-brand">
          <div className="otp-brand-icon">T</div>
          <span>TenantOS</span>
        </div>

        <div className="otp-header">
          <div className="otp-mail-icon">✉</div>
          <h1>Verify Your Email</h1>
          <p>
            Enter the verification code sent to your email
            to activate your employee account.
          </p>
        </div>

        {tenant && (
          <div className="otp-company-summary">
            <span className="otp-company-caption">REGISTERING WITH</span>
            <h3>{tenant.companyName}</h3>
            <p>Tenant ID: {tenant.tenantId}</p>
          </div>
        )}

        <form onSubmit={handleVerify} className="employee-otp-form">

          <label>Email Address</label>

          <input
            className="otp-email-input"
            type="email"
            value={email || ''}
            readOnly
          />

          <label>6-Digit Verification Code</label>

          <input
            className="otp-code-input"
            type="text"
            placeholder="000000"
            value={otp}
            onChange={(e) =>
              setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))
            }
            maxLength={6}
            inputMode="numeric"
            autoComplete="one-time-code"
            required
          />

          <p className="otp-input-hint">
            Enter the 6-digit code to verify your email.
          </p>

          {error && (
            <p className="employee-otp-error">{error}</p>
          )}

          <button
            type="submit"
            className="employee-otp-btn"
            disabled={loading}
          >
            {loading ? 'Verifying OTP...' : 'Verify & Activate Account'}
            {!loading && <span>→</span>}
          </button>

        </form>

        <button
          type="button"
          className="employee-otp-back"
          onClick={() =>
            navigate('/employee-register', { state: { tenant } })
          }
        >
          ← Back to Registration
        </button>

        <p className="otp-security-note">
          🔒 Secure email verification powered by TenantOS
        </p>

      </div>
    </div>
  )
}

export default EmployeeOTP
