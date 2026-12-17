import { useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'





function App() {
  return (
    <div className="login-page">

      {/* Left Side */}
      <div className="left-section">

        <div className="brand">
          <div className="logo">T</div>
          <h1>TenantOS</h1>
        </div>

        <div className="hero-content">
          <h2>
            One Platform.
            <br />
            Multiple Businesses.
          </h2>

          <p>
            Manage your business with a powerful,
            secure and scalable multi-tenant SaaS platform.
          </p>

          <div className="features">
            <div>🔐 Secure Platform</div>
            <div>⚡ High Performance</div>
            <div>🏢 Multi-Tenant System</div>
          </div>
        </div>

        <p className="footer">
          © 2026 TenantOS. All rights reserved.
        </p>

      </div>

      {/* Right Side */}
      <div className="right-section">

        <div className="login-card">

          <h2>Welcome Back!</h2>

          <p className="subtitle">
            Sign in to access your workspace
          </p>

          <form onSubmit={(e) => e.preventDefault()}>

            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter your email"
              required
            />

            <label>Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              required
            />

            <div className="options">
              <label className="remember">
                <input type="checkbox" />
                Remember me
              </label>

              <a href="#forgot">Forgot Password?</a>
            </div>

            <button type="submit">
              Sign In →
            </button>

          </form>

          <p className="contact">
            Don't have an account?
            <a href="#contact"> Contact Administrator</a>
          </p>

        </div>

      </div>

    </div>
  );
}

export default App;

