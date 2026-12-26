
import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import api from '../services/api'
import Navbar from './Navbar'
import '../css/EmployeeDashboard.css'

import EmployeeSettings from './employee/EmployeeSettings'
import EmployeeSidebar from './employee/EmployeeSidebar'
import EmployeeTopbar from './employee/EmployeeTopbar'
import EmployeeDashboardHome from './employee/EmployeeDashboardHome'
import EmployeeTasks from './employee/EmployeeTasks'
import EmployeeLeaveRequest from './employee/EmployeeLeaveRequest'
import EmployeeReports from './employee/EmployeeReports'

// =====================================
// COMPANY THEMES
// =====================================

const themeColors = {
  blue: {
    primary: '#2563eb',
    sidebar: '#172554',
    background: '#f4f7fc'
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

// =====================================
// SAFE TENANT PARSER
// =====================================

const getSavedTenant = () => {
  try {
    return JSON.parse(
      localStorage.getItem('tenant') || 'null'
    )
  } catch (error) {
    console.error('Saved Tenant Parse Error:', error)
    return null
  }
}

// =====================================
// EMPLOYEE DASHBOARD
// =====================================

function EmployeeDashboard() {
  const navigate = useNavigate()
  const location = useLocation()

  // =====================================
  // EMPLOYEE STATES
  // =====================================

  const [employeeData, setEmployeeData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  // =====================================
  // DASHBOARD STATES
  // =====================================

  const [companyLogo, setCompanyLogo] = useState('')
  const [companyTheme, setCompanyTheme] = useState('blue')
  const [activePage, setActivePage] = useState('Dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // =====================================
  // EMPLOYEE PERSONAL THEME
  // =====================================

  const [employeeTheme, setEmployeeTheme] = useState(() => {
    const savedTheme = localStorage.getItem('employeeTheme')

    return savedTheme === 'dark' ? 'dark' : 'light'
  })

  useEffect(() => {
    localStorage.setItem('employeeTheme', employeeTheme)
  }, [employeeTheme])

  // =====================================
  // TASK STATES
  // =====================================

  const [currentTime, setCurrentTime] = useState(Date.now())

  const [myTasks, setMyTasks] = useState([])
  const [tasksLoading, setTasksLoading] = useState(false)
  const [tasksError, setTasksError] = useState('')
  const [taskMessage, setTaskMessage] = useState('')

  const [submissionTexts, setSubmissionTexts] = useState({})
  const [submissionFiles, setSubmissionFiles] = useState({})
  const [submittingTask, setSubmittingTask] = useState('')

  const [fileInputReset, setFileInputReset] = useState(0)

  // =====================================
  // UPDATE CURRENT TIME EVERY SECOND
  // =====================================

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(Date.now())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  // =====================================
  // TENANT INFORMATION
  // =====================================

  const tenant =
    location.state?.tenant ||
    getSavedTenant()

  // =====================================
  // COMPANY THEME STYLE
  // =====================================

  const selectedTheme =
    themeColors[companyTheme] || themeColors.blue

  const pageStyle = {
    '--company-primary': selectedTheme.primary,
    '--company-sidebar': selectedTheme.sidebar,
    '--company-background': selectedTheme.background,

    '--employee-theme-background':
      employeeTheme === 'dark'
        ? '#111827'
        : selectedTheme.background,

    '--employee-theme-text':
      employeeTheme === 'dark'
        ? '#f8fafc'
        : '#252747',

    '--employee-theme-card':
      employeeTheme === 'dark'
        ? '#1f2937'
        : '#ffffff',

    '--employee-theme-border':
      employeeTheme === 'dark'
        ? '#374151'
        : '#e5e7eb'
  }

  // =====================================
  // FETCH COMPANY THEME AND LOGO
  // =====================================

  useEffect(() => {
    let isMounted = true

    const fetchCompanyTheme = async () => {
      if (!tenant?.subdomain) return

      try {
        const response = await api.get(
          `/tenants/theme/${encodeURIComponent(tenant.subdomain)}`
        )

        if (isMounted && response.data?.success) {
          const data = response.data

          const theme = data.theme || 'blue'

          setCompanyTheme(
            themeColors[theme] ? theme : 'blue'
          )

          const apiOrigin = (
            import.meta.env.VITE_API_BASE_URL ||
            'http://localhost:5000/api'
          ).replace(/\/api\/?$/, '')

          const logoPath = data.logoUrl || ''

          const fullLogoUrl = logoPath
            ? logoPath.startsWith('http')
              ? logoPath
              : `${apiOrigin}${logoPath.startsWith('/') ? '' : '/'}${logoPath}`
            : ''

          setCompanyLogo(fullLogoUrl)
        }
      } catch (error) {
        console.error(
          'Employee Dashboard Theme and Logo Error:',
          error
        )
      }
    }

    fetchCompanyTheme()

    return () => {
      isMounted = false
    }
  }, [tenant?.subdomain])

  // =====================================
  // FETCH EMPLOYEE DASHBOARD
  // =====================================

  useEffect(() => {
    let isMounted = true

    const fetchDashboard = async () => {
      try {
        setLoading(true)
        setError('')

        const token = localStorage.getItem('employeeToken')

        if (!token) {
          throw new Error(
            'Employee token not found. Please login again.'
          )
        }

        if (!tenant?.subdomain) {
          throw new Error(
            'Company information not found. Please login again.'
          )
        }

        const response = await api.get(
          '/employees/dashboard-test',
          {
            headers: {
              Authorization: `Bearer ${token}`,
              'x-tenant-subdomain': tenant.subdomain
            }
          }
        )

        if (isMounted) {
          setEmployeeData(response.data)
        }
      } catch (err) {
        if (
          err.response?.data?.nextStep === 'complete-profile'
        ) {
          navigate('/employee-complete-profile', {
            state: { tenant },
            replace: true
          })

          return
        }

        if (isMounted) {
          setError(
            err.response?.data?.message ||
            err.message ||
            'Failed to load dashboard'
          )
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    fetchDashboard()

    return () => {
      isMounted = false
    }
  }, [tenant?.subdomain, navigate])

  // =====================================
  // FETCH EMPLOYEE ASSIGNED TASKS
  // =====================================

  const fetchMyTasks = async () => {
    try {
      setTasksLoading(true)
      setTasksError('')

      const token = localStorage.getItem('employeeToken')

      if (!token) {
        throw new Error(
          'Employee login token missing. Please login again.'
        )
      }

      if (!tenant?.subdomain) {
        throw new Error(
          'Company information not found.'
        )
      }

      const response = await api.get(
        '/tasks/my-tasks',
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'x-tenant-subdomain': tenant.subdomain
          }
        }
      )

      setMyTasks(
        Array.isArray(response.data?.tasks)
          ? response.data.tasks
          : []
      )
    } catch (err) {
      setTasksError(
        err.response?.data?.message ||
        err.message ||
        'Unable to load assigned tasks'
      )
    } finally {
      setTasksLoading(false)
    }
  }

  // =====================================
  // EMPLOYEE TASK SUBMISSION
  // =====================================

  const handleSubmitTask = async (taskId) => {
    try {
      setTasksError('')
      setTaskMessage('')

      if (submittingTask === taskId) return

      const submissionText =
        submissionTexts[taskId] || ''

      const selectedFile =
        submissionFiles[taskId] || null

      if (!submissionText.trim() || !selectedFile) {
        setTasksError(
          'Please enter submission details and attach a document.'
        )
        return
      }

      const selectedTask = myTasks.find(
        task => task._id === taskId
      )

      if (!selectedTask || !selectedTask.deadline) {
        setTasksError(
          'Task or deadline information not found.'
        )
        return
      }

      if (
        new Date(selectedTask.deadline).getTime() <= Date.now()
      ) {
        setTasksError(
          'Task deadline has expired. Submission is closed.'
        )

        await fetchMyTasks()
        return
      }

      const allowedExtensions = ['pdf', 'doc', 'docx']

      const extension = selectedFile.name
        .split('.')
        .pop()
        .toLowerCase()

      if (!allowedExtensions.includes(extension)) {
        setTasksError(
          'Only PDF, DOC and DOCX files are allowed.'
        )
        return
      }

      if (selectedFile.size > 5 * 1024 * 1024) {
        setTasksError(
          'File size must not exceed 5 MB.'
        )
        return
      }

      setSubmittingTask(taskId)

      const formData = new FormData()

      formData.append('taskId', taskId)
      formData.append(
        'submissionText',
        submissionText.trim()
      )
      formData.append(
        'submissionFile',
        selectedFile
      )

      const token = localStorage.getItem('employeeToken')

      if (!token || !tenant?.subdomain) {
        throw new Error(
          'Employee login or company information missing.'
        )
      }

      const response = await api.post(
        '/tasks/submit',
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'x-tenant-subdomain': tenant.subdomain
          }
        }
      )

      if (response.data.success) {
        setTaskMessage(
          'Task submitted successfully!'
        )

        setSubmissionTexts(prev => ({
          ...prev,
          [taskId]: ''
        }))

        setSubmissionFiles(prev => ({
          ...prev,
          [taskId]: null
        }))

        setFileInputReset(prev => prev + 1)

        await fetchMyTasks()
      } else {
        setTasksError(
          response.data.message ||
          'Task submission failed.'
        )
      }
    } catch (err) {
      setTasksError(
        err.response?.data?.message ||
        err.message ||
        'Failed to submit task. Please try again.'
      )
    } finally {
      setSubmittingTask('')
    }
  }

  // =====================================
  // LOGOUT
  // =====================================

  const handleLogout = () => {
    localStorage.removeItem('employeeToken')

    navigate('/employee-login', {
      state: { tenant },
      replace: true
    })
  }

  // =====================================
  // EMPLOYEE INFORMATION
  // =====================================

  const employee =
    employeeData?.employee ||
    employeeData

  const employeeName =
    employeeData?.name ||
    employee?.name ||
    employee?.fullName ||
    'Employee'

  const employeeId =
    employeeData?.employeeId ||
    employee?.employeeId ||
    'Not Available'

  const profileComplete =
    employeeData?.isProfileComplete ??
    employee?.isProfileComplete ??
    false

  // =====================================
  // PROFILE NAVIGATION
  // =====================================

  const handleProfile = () => {
    navigate('/employee-profile', {
      state: {
        tenant,
        employee
      }
    })
  }

  // =====================================
  // SIDEBAR MENU HANDLER
  // =====================================

  const handleMenuClick = (itemName) => {
    setActivePage(itemName)
    setSidebarOpen(false)

    if (itemName === 'Profile') {
      handleProfile()
      return
    }

    if (itemName === 'My Tasks') {
      fetchMyTasks()
    }
  }

  // =====================================
  // LOADING SCREEN
  // =====================================

  if (loading) {
    return (
      <div
        className={`employee-dashboard-page ${employeeTheme === 'dark' ? 'employee-dark-theme' : 'employee-light-theme'}`}
        style={pageStyle}
      >
        <div className="employee-dashboard-loading">
          <div className="employee-loader"></div>

          <h2>
            Loading Employee Dashboard...
          </h2>
        </div>
      </div>
    )
  }

  // =====================================
  // ERROR SCREEN
  // =====================================

  if (error) {
    return (
      <div
        className={`employee-dashboard-page ${employeeTheme === 'dark' ? 'employee-dark-theme' : 'employee-light-theme'}`}
        style={pageStyle}
      >
        <div className="employee-dashboard-error">
          <h2>
            Unable to Load Dashboard
          </h2>

          <p>{error}</p>

          <button
            onClick={() => {
              localStorage.removeItem('employeeToken')

              navigate('/employee-login', {
                state: { tenant },
                replace: true
              })
            }}
          >
            Back to Login
          </button>
        </div>
      </div>
    )
  }

  // =====================================
  // MAIN DASHBOARD
  // =====================================

  return (
    <div
      className={`employee-dashboard-page ${employeeTheme === 'dark' ? 'employee-dark-theme' : 'employee-light-theme'}`}
      style={pageStyle}
    >
      <Navbar
        type="dashboard"
        companyName={tenant?.companyName || 'TenantOS'}
        userName={employeeName}
        role="Employee"
        onLogout={handleLogout}
      />

      <div className="employee-app-layout">

        {/* EMPLOYEE SIDEBAR */}

        <EmployeeSidebar
          activePage={activePage}
          onMenuClick={handleMenuClick}
          sidebarOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          onLogout={handleLogout}
          companyLogo={companyLogo}
          companyName={tenant?.companyName}
        />

        {/* MAIN CONTENT */}

        <main className="employee-main-content">

          {/* TOPBAR */}

          <EmployeeTopbar
            activePage={activePage}
            tenant={tenant}
            employeeName={employeeName}
            sidebarOpen={sidebarOpen}
            setSidebarOpen={setSidebarOpen}
          />

          {/* DASHBOARD CONTENT */}

          {activePage === 'Dashboard' ? (

            <EmployeeDashboardHome
              employeeName={employeeName}
              employeeId={employeeId}
              profileComplete={profileComplete}
              tenant={tenant}
              employee={employee}
              navigate={navigate}
              handleProfile={handleProfile}
              handleMenuClick={handleMenuClick}
            />

          ) : activePage === 'My Tasks' ? (

            <EmployeeTasks
              fetchMyTasks={fetchMyTasks}
              tasksLoading={tasksLoading}
              tasksError={tasksError}
              taskMessage={taskMessage}
              myTasks={myTasks}
              currentTime={currentTime}
              submissionTexts={submissionTexts}
              setSubmissionTexts={setSubmissionTexts}
              submissionFiles={submissionFiles}
              setSubmissionFiles={setSubmissionFiles}
              fileInputReset={fileInputReset}
              submittingTask={submittingTask}
              handleSubmitTask={handleSubmitTask}
            />

          ) : activePage === 'Reports' ? (

            <EmployeeReports />

          ) : activePage === 'Leave Request' ? (

            <EmployeeLeaveRequest
              tenant={tenant}
            />

          ) : activePage === 'Settings' ? (

            <EmployeeSettings
              employee={employee}
              tenant={tenant}
              employeeTheme={employeeTheme}
              setEmployeeTheme={setEmployeeTheme}
            />

          ) : (

            <div className="employee-page-body">

              <section className="employee-section-heading employee-inner-page-heading">
                <div>
                  <span className="employee-eyebrow">
                    EMPLOYEE WORKSPACE
                  </span>

                  <h1>{activePage}</h1>

                  <p>
                    Manage and view your{' '}
                    {activePage.toLowerCase()} information.
                  </p>
                </div>
              </section>

              <section className="employee-coming-soon-panel">

                <div className="employee-coming-soon-icon">
                  {{
                    'My Projects': '▣',
                    Attendance: '◷',
                    'Leave Request': '▤',
                    'My Tasks': '✓',
                    Profile: '♙',
                    Reports: '▥',
                    Settings: '⚙'
                  }[activePage] || '▦'}
                </div>

                <h2>{activePage}</h2>

                <p>
                  This section is ready for UI integration.
                  Its data and actions can be connected to
                  your existing TenantOS APIs.
                </p>

              </section>

            </div>

          )}

        </main>

      </div>
    </div>
  )
}

export default EmployeeDashboard
