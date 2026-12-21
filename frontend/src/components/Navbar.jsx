
import React from 'react'
import { useNavigate } from 'react-router-dom'
import './Navbar.css'

const Navbar = ({
  type = 'dashboard',
  companyName,
  userName,
  role,
  onLogout
}) => {
  const navigate = useNavigate()

  const scrollToSection = (id) => {
    navigate('/')
    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({
        behavior: 'smooth'
      })
    }, 100)
  }

  // AUTH NAVBAR
  if (type === 'auth') {
    return (
      <header className="navbar auth-navbar">

        <div
          className="navbar-brand"
          onClick={() => navigate('/')}
        >
          <div className="navbar-logo">≋</div>
          <span>TenantOS</span>
        </div>

        <nav className="navbar-links">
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
    )
  }

  // DASHBOARD NAVBAR
  return (
    <header className="navbar dashboard-navbar">

      <h2 className="dashboard-company-title">
        {companyName || 'TenantOS Company'}
      </h2>

      <div className="dashboard-user-section">

        <span className="dashboard-user-info">
          {userName || 'User'} ({role || 'Member'})
        </span>

        <button
          onClick={onLogout}
          className="dashboard-logout-btn"
        >
          Logout
        </button>

      </div>

    </header>
  )
}

export default Navbar
