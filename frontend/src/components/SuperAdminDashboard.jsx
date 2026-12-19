
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import './SuperAdminDashboard.css'

function SuperAdminDashboard() {
  const navigate = useNavigate()

  const [adminData, setAdminData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const token = localStorage.getItem('superAdminToken')

        if (!token) {
          navigate('/super-admin-login', { replace: true })
          return
        }

        const response = await fetch(
          'http://localhost:5000/api/super-admin/dashboard',
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        const data = await response.json()

        if (!response.ok || !data.success) {
          throw new Error(data.message || 'Unable to load dashboard')
        }

        setAdminData(data.superAdmin)

      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboard()
  }, [navigate])

  const handleLogout = () => {
    localStorage.removeItem('superAdminToken')
    localStorage.removeItem('superAdmin')
    navigate('/', { replace: true })
  }

  if (loading) {
    return (
      <div className="super-dashboard-page">
        <h2 className="super-dashboard-loading">
          Loading Super Admin Dashboard...
        </h2>
      </div>
    )
  }

  if (error) {
    return (
      <div className="super-dashboard-page">
        <h2 className="super-dashboard-error">{error}</h2>
        <button className="super-logout-btn" onClick={handleLogout}>
          Back to Login
        </button>
      </div>
    )
  }

  return (
    <div className="super-dashboard-page">

      <header className="super-dashboard-navbar">
        <div className="super-dashboard-brand">
          TenantOS
        </div>
        <span className="super-dashboard-badge">
          Platform Admin
        </span>
      </header>

      <main className="super-dashboard-content">

        <h1>Welcome to TenantOS Super Admin Dashboard</h1>

        <p>Manage and monitor your TenantOS platform.</p>

        <div className="super-dashboard-card">

          <h2>Super Admin Information</h2>

          <p>
            <strong>Name:</strong> {adminData?.fullName || 'Not available'}
          </p>

          <p>
            <strong>Email:</strong> {adminData?.email || 'Not available'}
          </p>

          <p>
            <strong>Role:</strong> {adminData?.role || 'Not available'}
          </p>

          <button
            className="super-logout-btn"
            onClick={handleLogout}
          >
            Logout
          </button>

        </div>

      </main>

    </div>
  )
}

export default SuperAdminDashboard
