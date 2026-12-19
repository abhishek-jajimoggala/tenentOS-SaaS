
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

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

  const handleRegister = async (e) => {
    e.preventDefault()
    setError('')

    if (!tenant || !tenant.subdomain) {
      setError('Company information is missing. Please enter your company URL again.')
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
      // Step 1: Register employee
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
        throw new Error(registerData.message || 'Employee registration failed')
      }

      // Step 2: Generate registration OTP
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
          otpData.message || 'Registration completed, but OTP generation failed'
        )
      }

      // Step 3: Navigate to OTP page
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
    <div className="employee-login-container">
      <div className="employee-login-card">

        <h2>TenantOS</h2>
        <h1>Employee Registration</h1>
        <p>Create your company employee account</p>

        {tenant && (
          <div className="company-info">
            <h3>{tenant.companyName}</h3>
            <p>Tenant ID: {tenant.tenantId}</p>
          </div>
        )}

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

          {error && (
            <p className="error-message">{error}</p>
          )}

          <button type="submit" disabled={loading}>
            {loading ? 'Registering...' : 'Register'}
          </button>

        </form>

        <p>
          Already registered?{' '}
          <span
            onClick={() =>
              navigate('/employee-login', { state: { tenant } })
            }
            style={{ color: '#3978ff', cursor: 'pointer' }}
          >
            Login
          </span>
        </p>

        <button
          type="button"
          className="back-button"
          onClick={() =>
            navigate('/employee-login', { state: { tenant } })
          }
        >
          Back to Login
        </button>

      </div>
    </div>
  )
}

export default EmployeeRegister
