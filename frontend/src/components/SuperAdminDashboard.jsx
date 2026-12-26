
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import './SuperAdminDashboard.css'

// =====================================
// SUPER ADMIN MENU ITEMS
// =====================================

const menuItems = [
  { name: 'Dashboard', icon: '▦' },
  { name: 'Companies', icon: '▣' },
  { name: 'Admins', icon: '♙' },
  { name: 'Employees', icon: '♧' },
  { name: 'Leave Requests', icon: '▤' },
  { name: 'Tasks', icon: '✓' },
  { name: 'Roles & Permissions', icon: '⚙' },
  { name: 'Billing & Invoices', icon: '▣' },
  { name: 'Departments', icon: '▥' },
  { name: 'Projects', icon: '▧' },
  { name: 'Reports', icon: '▤' },
  { name: 'Settings', icon: '⚙' }
]

// =====================================
// DEFAULT STATISTICS
// =====================================

const defaultStatistics = {
  totalCompanies: 0,
  totalAdmins: 0,
  totalEmployees: 0,
  pendingLeaveRequests: 0
}

// =====================================
// SUPER ADMIN DASHBOARD
// =====================================

function SuperAdminDashboard() {
  const navigate = useNavigate()

  const [adminData, setAdminData] = useState(null)
  const [statistics, setStatistics] = useState(defaultStatistics)

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const [activePage, setActivePage] = useState('Dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // =====================================
  // GLOBAL ADMINS STATES
  // =====================================

  const [allAdmins, setAllAdmins] = useState([])
  const [adminsLoading, setAdminsLoading] = useState(false)
  const [adminsError, setAdminsError] = useState('')
  const [adminSearch, setAdminSearch] = useState('')
  const [adminsFetched, setAdminsFetched] = useState(false)

  // =====================================
  // COMPANIES STATES
  // =====================================

  const [companyName, setCompanyName] = useState('')
  const [subdomain, setSubdomain] = useState('')

  const [companyLoading, setCompanyLoading] = useState(false)
  const [companyError, setCompanyError] = useState('')
  const [companySuccess, setCompanySuccess] = useState('')
  const [createdCompany, setCreatedCompany] = useState(null)

  // =====================================
  // FETCH DASHBOARD DATA
  // =====================================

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

        setStatistics({
          totalCompanies: data.statistics?.totalCompanies ?? 0,
          totalAdmins: data.statistics?.totalAdmins ?? 0,
          totalEmployees: data.statistics?.totalEmployees ?? 0,
          pendingLeaveRequests:
            data.statistics?.pendingLeaveRequests ?? 0
        })

      } catch (err) {
        console.error('Dashboard Fetch Error:', err)
        setError(err.message)

      } finally {
        setLoading(false)
      }
    }

    fetchDashboard()
  }, [navigate])

  // =====================================
  // FETCH ALL COMPANY ADMINS
  // =====================================

  useEffect(() => {
    if (activePage !== 'Admins' || adminsFetched) {
      return
    }

    const fetchAllAdmins = async () => {
      try {
        setAdminsLoading(true)
        setAdminsError('')

        const token = localStorage.getItem('superAdminToken')

        if (!token) {
          navigate('/super-admin-login', { replace: true })
          return
        }

        const response = await fetch(
          'http://localhost:5000/api/super-admin/admins',
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        const data = await response.json()

        if (!response.ok || !data.success) {
          throw new Error(data.message || 'Unable to fetch admins')
        }

        setAllAdmins(data.admins || [])
        setAdminsFetched(true)

      } catch (err) {
        console.error('Global Admins Fetch Error:', err)
        setAdminsError(err.message)

      } finally {
        setAdminsLoading(false)
      }
    }

    fetchAllAdmins()
  }, [activePage, adminsFetched, navigate])

  // =====================================
  // LOGOUT
  // =====================================

  const handleLogout = () => {
    localStorage.removeItem('superAdminToken')
    localStorage.removeItem('superAdmin')

    navigate('/', { replace: true })
  }

  // =====================================
  // MENU CLICK
  // =====================================

  const handleMenuClick = (page) => {
    setActivePage(page)
    setSidebarOpen(false)
  }

  // =====================================
  // FILTER ADMINS
  // =====================================

  const filteredAdmins = allAdmins.filter((admin) => {
    const search = adminSearch.toLowerCase().trim()

    return (
      (admin.fullName || '').toLowerCase().includes(search) ||
      (admin.email || '').toLowerCase().includes(search) ||
      (admin.companyName || '').toLowerCase().includes(search) ||
      (admin.tenantId || '').toLowerCase().includes(search)
    )
  })

  // =====================================
  // REFRESH ADMINS
  // =====================================

  const handleRefreshAdmins = async () => {
    try {
      setAdminsLoading(true)
      setAdminsError('')

      const token = localStorage.getItem('superAdminToken')

      if (!token) {
        navigate('/super-admin-login', { replace: true })
        return
      }

      const response = await fetch(
        'http://localhost:5000/api/super-admin/admins',
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Unable to refresh admins')
      }

      setAllAdmins(data.admins || [])
      setAdminsFetched(true)

    } catch (err) {
      setAdminsError(err.message)

    } finally {
      setAdminsLoading(false)
    }
  }

  // =====================================
  // CREATE COMPANY
  // =====================================

  const handleCreateCompany = async (e) => {
    e.preventDefault()

    try {
      setCompanyLoading(true)
      setCompanyError('')
      setCompanySuccess('')
      setCreatedCompany(null)

      const token = localStorage.getItem('superAdminToken')

      if (!token) {
        navigate('/super-admin-login', { replace: true })
        return
      }

      if (!companyName.trim() || !subdomain.trim()) {
        setCompanyError('Company name and subdomain are required')
        return
      }

      const response = await fetch(
        'http://localhost:5000/api/super-admin/companies/create',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            companyName: companyName.trim(),
            subdomain: subdomain.trim().toLowerCase()
          })
        }
      )

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Unable to create company')
      }

      setCreatedCompany(data.tenant)
      setCompanySuccess('Company created successfully!')

      setStatistics(prev => ({
        ...prev,
        totalCompanies: prev.totalCompanies + 1
      }))

      setCompanyName('')
      setSubdomain('')

    } catch (err) {
      console.error('Create Company Error:', err)
      setCompanyError(err.message)

    } finally {
      setCompanyLoading(false)
    }
  }

  // =====================================
  // LOADING SCREEN
  // =====================================

  if (loading) {
    return (
      <div className="super-dashboard-page">
        <div className="super-dashboard-loading">
          Loading Super Admin Dashboard...
        </div>
      </div>
    )
  }

  // =====================================
  // ERROR SCREEN
  // =====================================

  if (error) {
    return (
      <div className="super-dashboard-page">
        <div className="super-dashboard-error">
          <h2>Unable to load dashboard</h2>
          <p>{error}</p>

          <button
            className="super-logout-btn"
            onClick={handleLogout}
          >
            Back to Login
          </button>
        </div>
      </div>
    )
  }

  // =====================================
  // MAIN UI
  // =====================================

  return (
    <div className="super-dashboard-page">

      {/* SIDEBAR */}

      <aside className={`super-sidebar ${sidebarOpen ? 'open' : ''}`}>

        <div className="super-sidebar-brand">
          <div className="super-brand-icon">T</div>

          <div>
            <h2>TenantOS</h2>
            <span>Platform Management</span>
          </div>
        </div>

        <div className="super-sidebar-label">
          MAIN MENU
        </div>

        <nav className="super-sidebar-menu">

          {menuItems.map((item) => (
            <button
              key={item.name}
              className={`super-menu-item ${
                activePage === item.name ? 'active' : ''
              }`}
              onClick={() => handleMenuClick(item.name)}
            >
              <span className="super-menu-icon">
                {item.icon}
              </span>

              <span>{item.name}</span>

              {activePage === item.name && (
                <span className="super-menu-active-indicator"></span>
              )}
            </button>
          ))}

        </nav>

        <div className="super-sidebar-bottom">

          <div className="super-sidebar-user">

            <div className="super-user-avatar">
              {adminData?.fullName?.charAt(0)?.toUpperCase() || 'S'}
            </div>

            <div className="super-user-details">
              <strong>{adminData?.fullName || 'Super Admin'}</strong>
              <span>Platform Administrator</span>
            </div>

          </div>

          <button
            className="super-sidebar-logout"
            onClick={handleLogout}
          >
            <span>↪</span>
            Logout
          </button>

        </div>

      </aside>

      {/* MAIN CONTENT */}

      <div className="super-dashboard-main">

        {/* TOPBAR */}

        <header className="super-dashboard-topbar">

          <div className="super-topbar-left">

            <button
              className="super-mobile-menu"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              ☰
            </button>

            <div>
              <span className="super-breadcrumb">
                TenantOS /
              </span>

              <strong>{activePage}</strong>
            </div>

          </div>

          <div className="super-topbar-right">

            <div className="super-topbar-profile">

              <div className="super-profile-avatar">
                {adminData?.fullName?.charAt(0)?.toUpperCase() || 'S'}
              </div>

              <div>
                <strong>{adminData?.fullName || 'Super Admin'}</strong>
                <span>Super Admin</span>
              </div>

            </div>

          </div>

        </header>

        {/* PAGE CONTENT */}

        <main className="super-dashboard-content">

          {/* =================================
              DASHBOARD PAGE
          ================================= */}

          {activePage === 'Dashboard' && (

            <>

              <div className="super-page-heading">

                <div>
                  <h1>
                    Welcome, {adminData?.fullName || 'Super Admin'}!
                  </h1>

                  <p>
                    Manage and monitor your entire TenantOS platform.
                  </p>
                </div>

                <span className="super-platform-badge">
                  ● Platform Active
                </span>

              </div>

              <section className="super-overview-section">

                <div className="super-section-heading">
                  <div>
                    <h2>Platform Overview</h2>
                    <p>
                      Complete overview of your platform management.
                    </p>
                  </div>
                </div>

                <div className="super-overview-grid">

                  <div className="super-overview-card">
                    <div className="super-overview-icon purple">▣</div>

                    <div>
                      <span>Total Companies</span>
                      <h3>{statistics.totalCompanies}</h3>
                      <p>Registered tenants</p>
                    </div>
                  </div>

                  <div className="super-overview-card">
                    <div className="super-overview-icon blue">♙</div>

                    <div>
                      <span>Total Admins</span>
                      <h3>{statistics.totalAdmins}</h3>
                      <p>Across all companies</p>
                    </div>
                  </div>

                  <div className="super-overview-card">
                    <div className="super-overview-icon green">♧</div>

                    <div>
                      <span>Total Employees</span>
                      <h3>{statistics.totalEmployees}</h3>
                      <p>Across all tenants</p>
                    </div>
                  </div>

                  <div className="super-overview-card">
                    <div className="super-overview-icon orange">▤</div>

                    <div>
                      <span>Pending Requests</span>
                      <h3>{statistics.pendingLeaveRequests}</h3>
                      <p>Leave requests</p>
                    </div>
                  </div>

                </div>

              </section>

              <section className="super-quick-section">

                <div className="super-section-heading">
                  <div>
                    <h2>Platform Management</h2>
                    <p>
                      Quick access to all management modules.
                    </p>
                  </div>
                </div>

                <div className="super-quick-grid">

                  {menuItems
                    .filter(item => item.name !== 'Dashboard')
                    .map(item => (

                      <button
                        key={item.name}
                        className="super-quick-card"
                        onClick={() => handleMenuClick(item.name)}
                      >
                        <span className="super-quick-icon">
                          {item.icon}
                        </span>

                        <strong>{item.name}</strong>

                        <span className="super-quick-arrow">→</span>
                      </button>

                    ))}

                </div>

              </section>

            </>

          )}

          {/* =================================
              COMPANIES PAGE
          ================================= */}

          {activePage === 'Companies' && (

            <section className="global-admins-section">

              <div className="super-page-heading">

                <div>
                  <h1>Company Management</h1>

                  <p>
                    Create and manage companies registered on TenantOS.
                  </p>
                </div>

                <span className="super-platform-badge">
                  Total Companies: {statistics.totalCompanies}
                </span>

              </div>

              <div className="company-create-card">

                <div className="company-create-heading">
                  <h2>Create New Company</h2>

                  <p>
                    Register a new company on the TenantOS platform.
                  </p>
                </div>

                <form onSubmit={handleCreateCompany}>

                  <div className="company-form-group">

                    <label>Company Name</label>

                    <input
                      type="text"
                      placeholder="Enter company name"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      required
                    />

                  </div>

                  <div className="company-form-group">

                    <label>Company Subdomain</label>

                    <div className="company-subdomain-input">

                      <input
                        type="text"
                        placeholder="e.g. infosys"
                        value={subdomain}
                        onChange={(e) =>
                          setSubdomain(
                            e.target.value
                              .toLowerCase()
                              .replace(/[^a-z0-9-]/g, '')
                          )
                        }
                        required
                      />

                      <span>.tenant.com</span>

                    </div>

                    <small>
                      Use lowercase letters, numbers and hyphens only.
                    </small>

                  </div>

                  {companyError && (
                    <div className="company-form-error">
                      {companyError}
                    </div>
                  )}

                  {companySuccess && createdCompany && (

                    <div className="company-form-success">

                      <h3>{companySuccess}</h3>

                      <p>
                        Company:{' '}
                        <strong>{createdCompany.companyName}</strong>
                      </p>

                      <p>
                        Tenant ID:{' '}
                        <strong>{createdCompany.tenantId}</strong>
                      </p>

                      <p>
                        Subdomain:{' '}
                        <strong>{createdCompany.subdomain}</strong>
                      </p>

                      <p>
                        Status:{' '}
                        <strong>{createdCompany.status || 'active'}</strong>
                      </p>

                    </div>

                  )}

                  <button
                    type="submit"
                    className="company-create-btn"
                    disabled={companyLoading}
                  >
                    {companyLoading
                      ? 'Creating Company...'
                      : '+ Create Company'}
                  </button>

                </form>

              </div>

            </section>

          )}

          {/* =================================
              GLOBAL ADMINS PAGE
          ================================= */}

          {activePage === 'Admins' && (

            <section className="global-admins-section">

              <div className="super-page-heading">

                <div>
                  <h1>Global Admins</h1>

                  <p>
                    View and monitor administrators across all companies.
                  </p>
                </div>

                <button
                  className="global-admin-refresh-btn"
                  onClick={handleRefreshAdmins}
                  disabled={adminsLoading}
                >
                  {adminsLoading ? 'Loading...' : '↻ Refresh'}
                </button>

              </div>

              {/* ADMIN STATISTICS */}

              <div className="global-admin-summary">

                <div className="global-admin-summary-card">
                  <span>Total Company Admins</span>
                  <h2>{allAdmins.length}</h2>
                </div>

                <div className="global-admin-summary-card">
                  <span>Companies</span>
                  <h2>{new Set(allAdmins.map(a => a.tenantId)).size}</h2>
                </div>

              </div>

              {/* SEARCH */}

              <div className="global-admin-toolbar">

                <div className="global-admin-search">

                  <span>⌕</span>

                  <input
                    type="text"
                    placeholder="Search by name, email, company or tenant ID..."
                    value={adminSearch}
                    onChange={(e) => setAdminSearch(e.target.value)}
                  />

                </div>

                <span className="global-admin-count">
                  Showing {filteredAdmins.length} of {allAdmins.length} admins
                </span>

              </div>

              {/* ERROR */}

              {adminsError && (
                <div className="global-admin-error">
                  {adminsError}
                </div>
              )}

              {/* LOADING */}

              {adminsLoading ? (

                <div className="global-admin-message">
                  Loading company administrators...
                </div>

              ) : (

                <div className="global-admin-table-wrapper">

                  <table className="global-admin-table">

                    <thead>
                      <tr>
                        <th>ADMINISTRATOR</th>
                        <th>EMAIL</th>
                        <th>MOBILE NUMBER</th>
                        <th>COMPANY</th>
                        <th>TENANT ID</th>
                        <th>ROLE</th>
                        <th>STATUS</th>
                      </tr>
                    </thead>

                    <tbody>

                      {filteredAdmins.length > 0 ? (

                        filteredAdmins.map((admin) => (

                          <tr key={admin.id}>

                            <td>
                              <div className="global-admin-name">

                                <div className="global-admin-avatar">
                                  {admin.fullName?.charAt(0)?.toUpperCase() || 'A'}
                                </div>

                                <strong>
                                  {admin.fullName || 'Not Available'}
                                </strong>

                              </div>
                            </td>

                            <td>{admin.email || '-'}</td>

                            <td>{admin.mobileNumber || '-'}</td>

                            <td>
                              <strong>
                                {admin.companyName || '-'}
                              </strong>
                            </td>

                            <td>
                              <span className="global-tenant-id">
                                {admin.tenantId || '-'}
                              </span>
                            </td>

                            <td>
                              <span className="global-admin-role">
                                {admin.role || 'Admin'}
                              </span>
                            </td>

                            <td>
                              <span className={`global-company-status ${
                                admin.companyStatus === 'active'
                                  ? 'active'
                                  : 'inactive'
                              }`}>
                                {admin.companyStatus || 'Unknown'}
                              </span>
                            </td>

                          </tr>

                        ))

                      ) : (

                        <tr>
                          <td colSpan="7" className="global-admin-empty">
                            {adminSearch
                              ? 'No admins match your search.'
                              : 'No company administrators found.'}
                          </td>
                        </tr>

                      )}

                    </tbody>

                  </table>

                </div>

              )}

            </section>

          )}

          {/* =================================
              OTHER MODULES
          ================================= */}

          {activePage !== 'Dashboard' &&
            activePage !== 'Companies' &&
            activePage !== 'Admins' && (

              <div className="super-module-placeholder">

                <div className="super-placeholder-icon">
                  {menuItems.find(item => item.name === activePage)?.icon}
                </div>

                <h2>{activePage}</h2>

                <p>
                  {activePage} management module will be implemented here.
                </p>

                <button
                  onClick={() => setActivePage('Dashboard')}
                >
                  Back to Dashboard
                </button>

              </div>

            )}

        </main>

      </div>

      {/* MOBILE OVERLAY */}

      {sidebarOpen && (
        <div
          className="super-sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

    </div>
  )
}

export default SuperAdminDashboard
