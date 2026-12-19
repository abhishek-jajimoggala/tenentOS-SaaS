
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import '../css/EmployeeOTP.css'
import '../css/AuthBackground.css'

function EmployeeOTP() {
  const location = useLocation()
  const navigate = useNavigate()

  const tenant = location.state?.tenant
  const email = location.state?.email

  const [otp, setOtp] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [employeeId, setEmployeeId] = useState('')

  const handleVerify = async (e) => {
    e.preventDefault()
    setError('')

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
          body: JSON.stringify({
            email,
            otp
          })
        }
      )

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'OTP verification failed')
      }

      setEmployeeId(data.employee?.employeeId || '')

      if (!data.employee?.employeeId) {
        throw new Error('Employee ID was not received from the server.')
      }

    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // Registration Success Screen
  if (employeeId) {
    return (
      <div className="employee-otp-container auth-background">
        <div className="employee-otp-card">

          <h2>TenantOS</h2>

          <h1>Registration Successful!</h1>

          <p>Your email has been verified successfully.</p>

          <div className="employee-otp-company">
            <h3>{tenant?.companyName}</h3>
            <p>Your Employee ID:</p>
            <h2>{employeeId}</h2>
          </div>

          <p>You can now log in to your employee account.</p>

          <button
            type="button"
            className="employee-otp-btn"
            onClick={() =>
              navigate('/employee-login', { state: { tenant } })
            }
          >
            Go to Login
          </button>

        </div>
      </div>
    )
  }

  // OTP Verification Screen
  return (
    <div className="employee-otp-container auth-background">
      <div className="employee-otp-card">

        <h2>TenantOS</h2>

        <h1>Employee OTP Verification</h1>

        <p>Enter the 6-digit OTP sent to your email address.</p>

        {tenant && (
          <div className="employee-otp-company">
            <h3>{tenant.companyName}</h3>
            <p>Tenant ID: {tenant.tenantId}</p>
          </div>
        )}

        <form onSubmit={handleVerify}>

          <label>Email Address</label>

          <input
            type="email"
            value={email || ''}
            readOnly
          />

          <label>Enter OTP</label>

          <input
            type="text"
            placeholder="Enter 6-digit OTP"
            value={otp}
            onChange={(e) =>
              setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))
            }
            maxLength={6}
            inputMode="numeric"
            autoComplete="one-time-code"
            required
          />

          {error && (
            <p className="employee-otp-error">{error}</p>
          )}

          <button
            type="submit"
            className="employee-otp-btn"
            disabled={loading}
          >
            {loading ? 'Verifying...' : 'Verify OTP'}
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

      </div>
    </div>
  )
}

export default EmployeeOTP
