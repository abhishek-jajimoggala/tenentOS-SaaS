
import { useEffect, useState } from 'react'
import api from '../../services/api'
import '../../css/CompanyEmployeesReadOnly.css'

function CompanyEmployeesReadOnly({ tenant }) {
  const [employees, setEmployees] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedEmployee, setSelectedEmployee] = useState(null)
  const [detailsLoading, setDetailsLoading] = useState(false)

  // =====================================
  // FETCH COMPANY EMPLOYEES
  // =====================================

  const fetchEmployees = async () => {
    try {
      setLoading(true)
      setError('')

      const token = localStorage.getItem('employeeToken')

      if (!token || !tenant?.subdomain) {
        throw new Error('Employee login or company information missing.')
      }

      const response = await api.get(
        '/employees/company/employees',
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'x-tenant-subdomain': tenant.subdomain
          }
        }
      )

      setEmployees(
        Array.isArray(response.data?.employees)
          ? response.data.employees
          : []
      )
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Failed to load company employees.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEmployees()
  }, [tenant?.subdomain])

  // =====================================
  // VIEW EMPLOYEE DETAILS
  // =====================================

  const handleViewDetails = async (employeeId) => {
    try {
      setDetailsLoading(true)
      setError('')
      setSelectedEmployee(null)

      const token = localStorage.getItem('employeeToken')

      const response = await api.get(
        `/employees/company/employees/${employeeId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'x-tenant-subdomain': tenant.subdomain
          }
        }
      )

      setSelectedEmployee(response.data?.employee || null)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load employee details.'
      )
    } finally {
      setDetailsLoading(false)
    }
  }

  // =====================================
  // SEARCH EMPLOYEES
  // =====================================

  const filteredEmployees = employees.filter((employee) => {
    const searchText = search.toLowerCase().trim()

    return (
      employee.employeeId?.toLowerCase().includes(searchText) ||
      employee.fullName?.toLowerCase().includes(searchText) ||
      employee.email?.toLowerCase().includes(searchText) ||
      employee.role?.toLowerCase().includes(searchText) ||
      employee.department?.toLowerCase().includes(searchText) ||
      employee.designation?.toLowerCase().includes(searchText)
    )
  })

  // =====================================
  // DATE FORMAT
  // =====================================

  const formatDate = (date) => {
    if (!date) return '—'

    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  // =====================================
  // LOADING
  // =====================================

  if (loading) {
    return (
      <div className="company-employees-container">
        <p className="company-employees-message">
          Loading company employees...
        </p>
      </div>
    )
  }

  // =====================================
  // MAIN CONTENT
  // =====================================

  return (
    <div className="company-employees-container">

      <div className="company-employees-header">
        <div>
          <span className="company-employees-eyebrow">
            VIEW ONLY ACCESS
          </span>

          <h1>Company Employees</h1>

          <p>
            View employee professional information.
          </p>
        </div>

        <button
          className="company-employees-refresh"
          onClick={fetchEmployees}
        >
          Refresh
        </button>
      </div>

      {error && (
        <div className="company-employees-error">
          {error}
        </div>
      )}

      <div className="company-employees-summary">
        <div>
          <span>Total Employees</span>
          <strong>{employees.length}</strong>
        </div>
      </div>

      <div className="company-employees-toolbar">
        <input
          type="text"
          placeholder="Search by ID, name, email, role..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="company-employees-table-wrapper">
        <table className="company-employees-table">
          <thead>
            <tr>
              <th>Employee ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Department</th>
              <th>Designation</th>
              <th>Joining Date</th>
              <th>Status</th>
              <th>Details</th>
            </tr>
          </thead>

          <tbody>
            {filteredEmployees.length > 0 ? (
              filteredEmployees.map((employee) => (
                <tr key={employee._id}>
                  <td>{employee.employeeId || '—'}</td>
                  <td>{employee.fullName || '—'}</td>
                  <td>{employee.email || '—'}</td>
                  <td>{employee.role || '—'}</td>
                  <td>{employee.department || '—'}</td>
                  <td>{employee.designation || '—'}</td>
                  <td>{formatDate(employee.joiningDate)}</td>

                  <td>
                    <span
                      className={`company-employee-status ${
                        employee.status?.toLowerCase() === 'active'
                          ? 'active'
                          : 'inactive'
                      }`}
                    >
                      {employee.status || '—'}
                    </span>
                  </td>

                  <td>
                    <button
                      className="company-employee-view-button"
                      onClick={() =>
                        handleViewDetails(employee._id)
                      }
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="9" className="company-employees-empty">
                  No employees found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* EMPLOYEE DETAILS */}

      {(detailsLoading || selectedEmployee) && (
        <div className="company-employee-modal-overlay">
          <div className="company-employee-modal">

            <div className="company-employee-modal-header">
              <h2>Employee Details</h2>

              <button
                onClick={() => {
                  setSelectedEmployee(null)
                  setDetailsLoading(false)
                }}
              >
                ×
              </button>
            </div>

            {detailsLoading ? (
              <p>Loading employee details...</p>
            ) : (
              <div className="company-employee-details-grid">

                <div>
                  <span>Employee ID</span>
                  <strong>{selectedEmployee.employeeId || '—'}</strong>
                </div>

                <div>
                  <span>Name</span>
                  <strong>{selectedEmployee.fullName || '—'}</strong>
                </div>

                <div>
                  <span>Email</span>
                  <strong>{selectedEmployee.email || '—'}</strong>
                </div>

                <div>
                  <span>Role</span>
                  <strong>{selectedEmployee.role || '—'}</strong>
                </div>

                <div>
                  <span>Department</span>
                  <strong>{selectedEmployee.department || '—'}</strong>
                </div>

                <div>
                  <span>Designation</span>
                  <strong>{selectedEmployee.designation || '—'}</strong>
                </div>

                <div>
                  <span>Joining Date</span>
                  <strong>
                    {formatDate(selectedEmployee.joiningDate)}
                  </strong>
                </div>

                <div>
                  <span>Status</span>
                  <strong>{selectedEmployee.status || '—'}</strong>
                </div>

              </div>
            )}

          </div>
        </div>
      )}

    </div>
  )
}

export default CompanyEmployeesReadOnly
