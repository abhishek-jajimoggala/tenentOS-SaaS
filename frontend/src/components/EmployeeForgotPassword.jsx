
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
    background: '#f1f5f9'
  }
}

function EmployeeForgotPassword() {
  const location = useLocation()
  const navigate = useNavigate()

  let storedTenant = null

  try {
    storedTenant = JSON.parse(localStorage.getItem('tenant') || 'null')
  } catch {
    storedTenant = null
  }

  const tenant = location.state?.tenant || storedTenant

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

  const selectedTheme = themeColors[companyTheme] || themeColors.blue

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
      setMessage('OTP verified successfully. Set your new password.')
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

  const handleBackToLogin = () => {
    navigate('/employee-login', {
      state: { tenant }
    })
  }

  return (
    <div
      className="employee-forgot-page"
      style={{
        '--company-primary': selectedTheme.primary,
        '--company-sidebar': selectedTheme.sidebar,
        '--company-background': selectedTheme.background
      }}
    >
      <style>{`
        * {
          box-sizing: border-box;
        }

        .employee-forgot-page {
          min-height: 100vh;
          display: grid;
          grid-template-columns: 1fr 1fr;
          font-family: Inter, Segoe UI, Arial, sans-serif;
          background: #f8fafc;
          color: #0f172a;
        }

        .forgot-left-panel {
          min-height: 100vh;
          padding: 65px 8%;
          display: flex;
          flex-direction: column;
          justify-content: center;
          position: relative;
          overflow: hidden;
          color: white;
          background:
            radial-gradient(
              circle at 90% 10%,
              rgba(255,255,255,0.16),
              transparent 30%
            ),
            linear-gradient(
              145deg,
              var(--company-sidebar),
              var(--company-primary)
            );
        }

        .forgot-left-panel::before {
          content: '';
          position: absolute;
          width: 320px;
          height: 320px;
          border-radius: 50%;
          border: 1px solid rgba(255,255,255,0.12);
          right: -100px;
          bottom: -100px;
        }

        .forgot-left-panel::after {
          content: '';
          position: absolute;
          width: 220px;
          height: 220px;
          border-radius: 50%;
          border: 1px solid rgba(255,255,255,0.10);
          right: -40px;
          bottom: -40px;
        }

        .forgot-brand {
          display: flex;
          align-items: center;
          gap: 13px;
          margin-bottom: 65px;
          position: relative;
          z-index: 1;
        }

        .forgot-brand-icon {
          width: 48px;
          height: 48px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 14px;
          background: rgba(255,255,255,0.18);
          font-size: 25px;
          font-weight: 800;
        }

        .forgot-brand-name {
          font-size: 25px;
          font-weight: 800;
          letter-spacing: -0.5px;
        }

        .forgot-brand-tagline {
          font-size: 12px;
          margin-top: 3px;
          color: rgba(255,255,255,0.7);
        }

        .forgot-left-content {
          position: relative;
          z-index: 1;
          max-width: 550px;
        }

        .forgot-eyebrow {
          display: inline-block;
          padding: 8px 14px;
          margin-bottom: 25px;
          border-radius: 30px;
          background: rgba(255,255,255,0.13);
          border: 1px solid rgba(255,255,255,0.16);
          color: #e0e7ff;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 1px;
          text-transform: uppercase;
        }

        .forgot-left-content h1 {
          font-size: clamp(36px, 4vw, 55px);
          line-height: 1.16;
          letter-spacing: -1.5px;
          margin: 0 0 24px;
          font-weight: 800;
        }

        .forgot-left-content h1 span {
          color: #bfdbfe;
        }

        .forgot-left-content p {
          max-width: 440px;
          font-size: 16px;
          line-height: 1.85;
          color: rgba(255,255,255,0.76);
          margin: 0;
        }

        .forgot-benefits {
          margin-top: 38px;
          display: flex;
          flex-direction: column;
          gap: 17px;
        }

        .forgot-benefit {
          display: flex;
          align-items: center;
          gap: 12px;
          color: rgba(255,255,255,0.88);
          font-size: 14px;
        }

        .forgot-benefit-icon {
          width: 30px;
          height: 30px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 9px;
          background: rgba(255,255,255,0.15);
          font-size: 15px;
        }

        .forgot-left-footer {
          margin-top: 65px;
          color: rgba(255,255,255,0.55);
          font-size: 12px;
          position: relative;
          z-index: 1;
        }

        .forgot-right-panel {
          min-height: 100vh;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 45px 25px;
          background:
            radial-gradient(
              circle at 100% 0%,
              var(--company-background),
              transparent 38%
            ),
            #f8fafc;
        }

        .forgot-card {
          width: 100%;
          max-width: 460px;
          padding: 42px;
          border: 1px solid #e2e8f0;
          border-radius: 24px;
          background: white;
          box-shadow: 0 20px 65px rgba(15,23,42,0.09);
        }

        .forgot-card-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
        }

        .forgot-card-logo {
          font-size: 15px;
          font-weight: 800;
          color: var(--company-primary);
        }

        .forgot-secure-badge {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 7px 10px;
          background: #f0fdf4;
          color: #15803d;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 700;
        }

        .forgot-step-indicator {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 30px;
        }

        .forgot-step-dot {
          height: 5px;
          flex: 1;
          border-radius: 10px;
          background: #e2e8f0;
        }

        .forgot-step-dot.active {
          background: var(--company-primary);
        }

        .forgot-card h2 {
          margin: 0 0 12px;
          font-size: 29px;
          line-height: 1.3;
          color: #0f172a;
          font-weight: 800;
          letter-spacing: -0.6px;
        }

        .forgot-subtitle {
          color: #64748b;
          font-size: 14px;
          line-height: 1.7;
          margin: 0 0 27px;
        }

        .forgot-company-box {
          padding: 15px;
          margin-bottom: 23px;
          border: 1px solid var(--company-primary);
          border-radius: 13px;
          background: var(--company-background);
        }

        .forgot-company-title {
          font-size: 11px;
          color: #64748b;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.7px;
          margin-bottom: 5px;
        }

        .forgot-company-name {
          color: #0f172a;
          font-size: 14px;
          font-weight: 700;
          overflow-wrap: anywhere;
        }

        .forgot-company-id {
          color: #64748b;
          font-size: 12px;
          margin-top: 5px;
        }

        .forgot-label {
          display: block;
          margin: 18px 0 8px;
          color: #334155;
          font-size: 13px;
          font-weight: 700;
        }

        .forgot-input {
          width: 100%;
          padding: 14px 15px;
          border: 1px solid #cbd5e1;
          border-radius: 11px;
          background: #fff;
          color: #0f172a;
          font-size: 14px;
          outline: none;
          transition: border 0.2s, box-shadow 0.2s;
        }

        .forgot-input:focus {
          border-color: var(--company-primary);
          box-shadow: 0 0 0 3px var(--company-background);
        }

        .forgot-input:disabled {
          background: #f8fafc;
          color: #64748b;
          cursor: not-allowed;
        }

        .forgot-submit-button {
          width: 100%;
          padding: 15px;
          margin-top: 25px;
          border: none;
          border-radius: 11px;
          background: var(--company-primary);
          color: white;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          transition: transform 0.2s, opacity 0.2s, box-shadow 0.2s;
          box-shadow: 0 7px 18px var(--company-background);
        }

        .forgot-submit-button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 10px 22px rgba(15,23,42,0.13);
        }

        .forgot-submit-button:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        .forgot-alert {
          padding: 12px 14px;
          border-radius: 10px;
          font-size: 13px;
          line-height: 1.6;
          margin-top: 18px;
          overflow-wrap: anywhere;
        }

        .forgot-error {
          background: #fef2f2;
          border: 1px solid #fecaca;
          color: #b91c1c;
        }

        .forgot-success {
          background: #f0fdf4;
          border: 1px solid #bbf7d0;
          color: #15803d;
        }

        .forgot-login-footer {
          text-align: center;
          margin-top: 27px;
          font-size: 13px;
          color: #64748b;
        }

        .forgot-login-link {
          color: var(--company-primary);
          font-weight: 700;
          cursor: pointer;
          margin-left: 4px;
        }

        .forgot-login-link:hover {
          text-decoration: underline;
        }

        .forgot-security-note {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          margin-top: 25px;
          font-size: 11px;
          color: #94a3b8;
        }

        @media (max-width: 900px) {
          .employee-forgot-page {
            grid-template-columns: 1fr;
          }

          .forgot-left-panel {
            min-height: auto;
            padding: 35px 8%;
          }

          .forgot-brand {
            margin-bottom: 35px;
          }

          .forgot-left-content h1 {
            font-size: 36px;
          }

          .forgot-left-content p {
            font-size: 14px;
          }

          .forgot-benefits {
            margin-top: 25px;
          }

          .forgot-left-footer {
            margin-top: 30px;
          }

          .forgot-right-panel {
            min-height: auto;
            padding: 35px 20px;
          }
        }

        @media (max-width: 480px) {
          .forgot-card {
            padding: 27px 22px;
            border-radius: 18px;
          }

          .forgot-card h2 {
            font-size: 25px;
          }

          .forgot-left-content h1 {
            font-size: 31px;
          }

          .forgot-brand {
            margin-bottom: 25px;
          }

          .forgot-left-panel {
            padding: 30px 23px;
          }

          .forgot-right-panel {
            padding: 25px 15px;
          }
        }
      `}</style>

      {/* LEFT BRANDING PANEL */}
      <section className="forgot-left-panel">
        <div className="forgot-brand">
          <div className="forgot-brand-icon">T</div>

          <div>
            <div className="forgot-brand-name">TenantOS</div>
            <div className="forgot-brand-tagline">
              Smart Workspace Management
            </div>
          </div>
        </div>

        <div className="forgot-left-content">
          <div className="forgot-eyebrow">
            Account Recovery Center
          </div>

          <h1>
            Secure Your Account.
            <br />
            <span>Get Back to Work.</span>
          </h1>

          <p>
            Forgot your password? No worries.
            Verify your identity and securely reset your password
            to get back to your company workspace.
          </p>

          <div className="forgot-benefits">
            <div className="forgot-benefit">
              <div className="forgot-benefit-icon">✓</div>
              Secure identity verification
            </div>

            <div className="forgot-benefit">
              <div className="forgot-benefit-icon">✓</div>
              OTP-based password recovery
            </div>

            <div className="forgot-benefit">
              <div className="forgot-benefit-icon">✓</div>
              Protected company workspace
            </div>
          </div>
        </div>

        <div className="forgot-left-footer">
          Secure Access. Better Work. Together.
        </div>
      </section>

      {/* RIGHT FORM PANEL */}
      <section className="forgot-right-panel">
        <div className="forgot-card">
          <div className="forgot-card-top">
            <div className="forgot-card-logo">
              TENANTOS
            </div>

            <div className="forgot-secure-badge">
              <span>●</span> Secure Process
            </div>
          </div>

          {/* STEP PROGRESS */}
          <div className="forgot-step-indicator">
            <div className={`forgot-step-dot ${step >= 1 ? 'active' : ''}`} />
            <div className={`forgot-step-dot ${step >= 2 ? 'active' : ''}`} />
            <div className={`forgot-step-dot ${step >= 3 ? 'active' : ''}`} />
          </div>

          <h2>
            {step === 1
              ? 'Forgot Password?'
              : step === 2
              ? 'Verify Your OTP'
              : 'Create New Password'}
          </h2>

          <p className="forgot-subtitle">
            {step === 1
              ? 'Enter your employee details. We will help you securely recover your account.'
              : step === 2
              ? 'Enter the 6-digit verification code to confirm your identity.'
              : 'Choose a strong new password to secure your account.'}
          </p>

          {/* COMPANY DETAILS */}
          {tenant && (
            <div className="forgot-company-box">
              <div className="forgot-company-title">
                Company Workspace
              </div>

              <div className="forgot-company-name">
                {tenant.companyName || 'TenantOS Company'}
              </div>

              <div className="forgot-company-id">
                Tenant ID: {tenant.tenantId || 'Not available'}
              </div>
            </div>
          )}

          {/* STEP 1 */}
          {step === 1 && (
            <form onSubmit={handleSendOTP}>
              <label className="forgot-label">
                Employee ID
              </label>

              <input
                className="forgot-input"
                placeholder="Enter your Employee ID"
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                required
              />

              <label className="forgot-label">
                Registered Email Address
              </label>

              <input
                className="forgot-input"
                type="email"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <button
                className="forgot-submit-button"
                type="submit"
                disabled={loading}
              >
                {loading ? 'Sending OTP...' : 'Send Verification OTP →'}
              </button>
            </form>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <form onSubmit={handleVerifyOTP}>
              <label className="forgot-label">
                Registered Email Address
              </label>

              <input
                className="forgot-input"
                value={email}
                disabled
              />

              <label className="forgot-label">
                Verification Code
              </label>

              <input
                className="forgot-input"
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
                className="forgot-submit-button"
                type="submit"
                disabled={loading || otp.length !== 6}
              >
                {loading ? 'Verifying OTP...' : 'Verify OTP →'}
              </button>
            </form>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <form onSubmit={handleResetPassword}>
              <label className="forgot-label">
                New Password
              </label>

              <input
                className="forgot-input"
                type="password"
                placeholder="Enter new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength={8}
                required
              />

              <label className="forgot-label">
                Confirm New Password
              </label>

              <input
                className="forgot-input"
                type="password"
                placeholder="Re-enter new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                minLength={8}
                required
              />

              <button
                className="forgot-submit-button"
                type="submit"
                disabled={loading}
              >
                {loading ? 'Resetting Password...' : 'Reset Password →'}
              </button>
            </form>
          )}

          {/* ALERTS */}
          {error && (
            <div className="forgot-alert forgot-error">
              {error}
            </div>
          )}

          {message && (
            <div className="forgot-alert forgot-success">
              {message}
            </div>
          )}

          {/* BACK TO LOGIN */}
          <div className="forgot-login-footer">
            Remember your password?

            <span
              className="forgot-login-link"
              onClick={handleBackToLogin}
            >
              Back to Login
            </span>
          </div>

          <div className="forgot-security-note">
            🔒 Your account recovery is protected
          </div>
        </div>
      </section>
    </div>
  )
}

export default EmployeeForgotPassword
