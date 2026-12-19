
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './Home.css'

function Home() {
  const navigate = useNavigate()

  const [companyUrl, setCompanyUrl] = useState('')
  const [accessType, setAccessType] = useState('employee')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleContinue = async (e) => {
    e.preventDefault()
    setError('')

    if (!companyUrl.trim()) {
      setError('Please enter your company URL')
      return
    }

    try {
      setLoading(true)

      let subdomain = companyUrl.trim()
        .replace(/^https?:\/\//, '')
        .split('/')[0]
        .split(':')[0]
        .toLowerCase()

      if (subdomain.endsWith('.tenant.com')) {
        subdomain = subdomain.replace('.tenant.com', '')
      } else if (subdomain.endsWith('.localhost')) {
        subdomain = subdomain.replace('.localhost', '')
      }

      const response = await fetch(
        'http://localhost:5000/api/tenants/validate',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ subdomain })
        }
      )

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Company not found')
      }

      const tenant = data.tenant

      if (accessType === 'employee') {
        navigate('/employee-login', { state: { tenant } })
      } else {
        navigate('/admin-login', { state: { tenant } })
      }

    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="home-page">

      {/* Navbar */}
      <header className="home-navbar">

        <div className="brand">
          <div className="brand-logo">≋</div>
          <span>TenantOS</span>
        </div>

        <div className="platform-badge">
          Multi-Tenant Platform
        </div>

      </header>

      {/* Main Content */}
      <main className="home-main">

        <h1>Welcome to TenantOS</h1>

        <p className="home-description">
          One platform. Multiple companies. Smarter workforce management.
        </p>

        <form onSubmit={handleContinue}>

          {/* Company URL */}
          <label className="section-label">
            Enter Your Company URL
          </label>

          <input
            className="company-url-input"
            type="text"
            placeholder="Enter company URL"
            value={companyUrl}
            onChange={(e) => setCompanyUrl(e.target.value)}
            required
          />

          {/* Access Type */}
          <label className="section-label access-heading">
            Choose your access type
          </label>

          <div className="access-cards">

            <div
              className={`access-card admin-card ${
                accessType === 'admin' ? 'selected' : ''
              }`}
              onClick={() => setAccessType('admin')}
            >
              <div className="access-icon admin-icon">♢</div>

              <h3>Company Admin</h3>

              <p>Manage company and employees</p>

              {accessType === 'admin' && (
                <span className="selected-label">Selected</span>
              )}
            </div>

            <div
              className={`access-card employee-card ${
                accessType === 'employee' ? 'selected' : ''
              }`}
              onClick={() => setAccessType('employee')}
            >
              <div className="access-icon employee-icon">♧</div>

              <h3>Employee</h3>

              <p>Access employee workspace</p>

              {accessType === 'employee' && (
                <span className="selected-label">Selected</span>
              )}
            </div>

          </div>

          {error && (
            <p className="home-error">{error}</p>
          )}

          <button
            className="continue-button"
            type="submit"
            disabled={loading}
          >
            {loading ? 'Checking...' : 'Continue'}
          </button>

        </form>

        {/* Super Admin Section */}
        <section className="super-admin-section">

          <div className="crown-icon">♛</div>

          <h3>Platform Administrator?</h3>

          <p>
            For TenantOS platform monitoring and company management.
          </p>

          <button
            type="button"
            className="super-admin-button"
            onClick={() => navigate('/super-admin-login')}
          >
            Super Admin Login
          </button>

        </section>

      </main>

      {/* Footer */}
      <footer className="home-footer">
        © 2026 TenantOS · Secure Workforce Management
      </footer>

    </div>
  )
}

export default Home
