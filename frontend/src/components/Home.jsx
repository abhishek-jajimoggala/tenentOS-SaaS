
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

    const subdomain = companyUrl.trim().toLowerCase()

    if (!subdomain) {
      setError('Please enter your company subdomain')
      return
    }

    if (!/^[a-z0-9-]+$/.test(subdomain)) {
      setError('Please enter a valid company subdomain')
      return
    }

    try {
      setLoading(true)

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
        navigate('/employee-login', {
          state: { tenant }
        })
      } else {
        navigate('/admin-login', {
          state: { tenant }
        })
      }

    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: 'smooth'
    })
  }

  return (
    <div className="home-page">

      {/* NAVBAR */}

      <header className="home-navbar">

        <div
          className="brand"
          onClick={() => scrollToSection('home')}
        >
          <div className="brand-logo">≋</div>
          <span>TenantOS</span>
        </div>

        <nav className="home-nav-links">
          <a onClick={() => scrollToSection('home')}>Home</a>
          <a onClick={() => scrollToSection('about')}>About</a>
          <a onClick={() => scrollToSection('features')}>Features</a>
          <a onClick={() => scrollToSection('solutions')}>Solutions</a>
          <a onClick={() => scrollToSection('contact')}>Contact</a>
        </nav>

        <button
          className="navbar-start-button"
          onClick={() => scrollToSection('get-started')}
        >
          Get Started
        </button>

      </header>

      {/* HERO SECTION */}

      <section className="hero-section" id="home">

        <div className="hero-content">

          <span className="hero-tag">
            SMART MULTI-TENANT SAAS PLATFORM
          </span>

          <h1>
            Manage Your Workforce
            <span> Smarter with TenantOS</span>
          </h1>

          <p>
            One powerful platform to manage multiple companies,
            employees, teams and business operations securely.
          </p>

          <div className="hero-buttons">

            <button
              onClick={() => scrollToSection('get-started')}
            >
              Get Started
            </button>

            <button
              className="hero-secondary-button"
              onClick={() => scrollToSection('about')}
            >
              Explore Platform
            </button>

          </div>

        </div>

        <div className="hero-image">
          <img
            src="/com-disc.jpg"
            alt="Modern office and technology workspace"
          />
        </div>

      </section>

      {/* ABOUT SECTION */}

      <section className="about-section" id="about">

        <div className="section-heading">
          <span>ABOUT TENANTOS</span>
          <h2>One Platform. Multiple Companies.</h2>
          <p>
            Simplifying workforce management through a secure
            and centralized multi-tenant platform.
          </p>
        </div>

        <div className="about-content">

          <div className="about-image">
            <img
              src="/com-disc.jpg"
              alt="Business team working together"
            />
          </div>

          <div className="about-text">

            <h3>Welcome to TenantOS</h3>

            <p>
              TenantOS is a multi-tenant SaaS platform designed
              to help organizations manage their companies,
              employees and business activities from one place.
            </p>

            <p>
              Each company gets its own independent workspace,
              allowing administrators to manage employees,
              assign responsibilities and control access securely.
            </p>

            <button
              onClick={() => scrollToSection('features')}
            >
              Discover Features
            </button>

          </div>

        </div>

      </section>

      {/* FEATURES SECTION */}

      <section className="features-section" id="features">

        <div className="section-heading">
          <span>OUR FEATURES</span>
          <h2>Everything Your Business Needs</h2>
          <p>
            Powerful tools to simplify your company management.
          </p>
        </div>

        <div className="features-grid">

          <div className="feature-card">
            <div className="feature-icon">🏢</div>
            <h3>Multi-Tenant Management</h3>
            <p>
              Manage multiple companies independently
              within one centralized platform.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">👥</div>
            <h3>Employee Management</h3>
            <p>
              Register, manage and organize employees
              within your company workspace.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🔐</div>
            <h3>Secure Authentication</h3>
            <p>
              Secure login, email OTP verification
              and password recovery.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">📋</div>
            <h3>Role-Based Access</h3>
            <p>
              Manage Worker, Viewer, Manager and
              Head Admin permissions.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">📊</div>
            <h3>Dashboard Management</h3>
            <p>
              Access company information and
              manage operations through dashboards.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🎨</div>
            <h3>Custom Company Themes</h3>
            <p>
              Personalize your company workspace
              with different theme colors.
            </p>
          </div>

        </div>

      </section>

      {/* SOLUTIONS SECTION */}

      <section className="solutions-section" id="solutions">

        <div className="section-heading">
          <span>OUR SOLUTIONS</span>
          <h2>Designed for Every Role</h2>
          <p>
            Dedicated access and features for different
            users in your organization.
          </p>
        </div>

        <div className="solutions-grid">

          <div className="solution-card">
            <div className="solution-icon">👑</div>
            <h3>Super Admin</h3>
            <p>
              Monitor the platform, create companies
              and manage the overall tenant environment.
            </p>
          </div>

          <div className="solution-card">
            <div className="solution-icon">💼</div>
            <h3>Company Admin</h3>
            <p>
              Manage company information, invite employees,
              configure roles and oversee operations.
            </p>
          </div>

          <div className="solution-card">
            <div className="solution-icon">👨‍💻</div>
            <h3>Employee</h3>
            <p>
              Access your company workspace and
              perform activities according to your role.
            </p>
          </div>

        </div>

      </section>

      {/* HOW IT WORKS */}

      <section className="how-section">

        <div className="section-heading">
          <span>SIMPLE WORKFLOW</span>
          <h2>How TenantOS Works</h2>
        </div>

        <div className="steps-grid">

          <div className="step-card">
            <div className="step-number">01</div>
            <h3>Register Company</h3>
            <p>
              Super Admin creates and registers a company
              on the platform.
            </p>
          </div>

          <div className="step-card">
            <div className="step-number">02</div>
            <h3>Admin Setup</h3>
            <p>
              Company Admin registers and sets up
              the company workspace.
            </p>
          </div>

          <div className="step-card">
            <div className="step-number">03</div>
            <h3>Invite Employees</h3>
            <p>
              Admin shares invitations with employees
              to join the company.
            </p>
          </div>

          <div className="step-card">
            <div className="step-number">04</div>
            <h3>Manage Workspace</h3>
            <p>
              Employees access their workspace and
              collaborate with their team.
            </p>
          </div>

        </div>

      </section>

      {/* GET STARTED SECTION */}

      <section className="get-started-section" id="get-started">

        <div className="section-heading">
          <span>ACCESS YOUR WORKSPACE</span>
          <h2>Welcome Back to TenantOS</h2>
          <p>
            Enter your company subdomain and choose
            how you want to access your workspace.
          </p>
        </div>

        <div className="access-form-card">

          <form onSubmit={handleContinue}>

            <label className="section-label">
              Enter Your Company URL
            </label>

            <div className="company-url-wrapper">

              <input
                className="company-url-input"
                type="text"
                placeholder="Enter subdomain"
                value={companyUrl}
                onChange={(e) => {
                  setCompanyUrl(
                    e.target.value
                      .toLowerCase()
                      .replace(/[^a-z0-9-]/g, '')
                  )
                  setError('')
                }}
                required
              />

              <span className="url-suffix">
                .tenant.com
              </span>

            </div>

            <p className="url-example">
              Example: hcl.tenant.com
            </p>

            <label className="section-label">
              Choose Your Access Type
            </label>

            <div className="access-cards">

              <div
                className={`access-card ${
                  accessType === 'admin' ? 'selected' : ''
                }`}
                onClick={() => setAccessType('admin')}
              >
                <div className="access-icon">💼</div>
                <h3>Company Admin</h3>
                <p>Manage company and employees</p>

                {accessType === 'admin' && (
                  <span className="selected-label">
                    Selected
                  </span>
                )}
              </div>

              <div
                className={`access-card ${
                  accessType === 'employee' ? 'selected' : ''
                }`}
                onClick={() => setAccessType('employee')}
              >
                <div className="access-icon">👨‍💻</div>
                <h3>Employee</h3>
                <p>Access employee workspace</p>

                {accessType === 'employee' && (
                  <span className="selected-label">
                    Selected
                  </span>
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

        </div>

        <div className="super-admin-section">

          <div className="crown-icon">♛</div>

          <h3>Platform Administrator?</h3>

          <p>
            For TenantOS platform monitoring and
            company management.
          </p>

          <button
            className="super-admin-button"
            onClick={() => navigate('/super-admin-login')}
          >
            Super Admin Login
          </button>

        </div>

      </section>

      {/* CONTACT SECTION */}

      <section className="contact-section" id="contact">

        <div className="section-heading">
          <span>CONTACT</span>
          <h2>Connect With TenantOS</h2>
          <p>
            A centralized platform for smarter workforce management.
          </p>
        </div>

        <div className="contact-card">
          <div className="contact-icon">✉</div>
          <h3>Have Questions?</h3>
          <p>
            Contact your platform administrator
            for TenantOS access and support.
          </p>
          <button
            onClick={() => scrollToSection('get-started')}
          >
            Access TenantOS
          </button>
        </div>

      </section>

      {/* FOOTER */}

      <footer className="home-footer">

        <div className="footer-content">

          <div className="footer-brand">
            <h2>TenantOS</h2>
            <p>
              Simplifying workforce management
              through smart SaaS technology.
            </p>
          </div>

          <div className="footer-links">
            <h3>Quick Links</h3>
            <a onClick={() => scrollToSection('home')}>Home</a>
            <a onClick={() => scrollToSection('about')}>About</a>
            <a onClick={() => scrollToSection('features')}>Features</a>
            <a onClick={() => scrollToSection('solutions')}>Solutions</a>
          </div>

          <div className="footer-links">
            <h3>Platform</h3>
            <a onClick={() => scrollToSection('get-started')}>
              Get Started
            </a>
            <a onClick={() => navigate('/super-admin-login')}>
              Super Admin Login
            </a>
            <a onClick={() => scrollToSection('contact')}>
              Contact
            </a>
          </div>

        </div>

        <div className="footer-bottom">
          © 2026 TenantOS. All Rights Reserved.
          Secure Workforce Management Platform.
        </div>

      </footer>

    </div>
  )
}

export default Home
