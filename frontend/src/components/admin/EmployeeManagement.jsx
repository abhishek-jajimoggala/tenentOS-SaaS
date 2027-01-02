
import React, { useEffect, useState } from 'react';
import api from '../../services/api';

const EmployeeManagement = ({
  handleAddEmployee,
  fetchEmployees,
  employeeLoading,
  employeeActionMessage,
  employees,
  employeeSearch,
  setEmployeeSearch,
  employeeStatusFilter,
  setEmployeeStatusFilter,
  employeeError,
  filteredEmployees,
  fetchEmployeeDetails,
  handleEditEmployee,
  updatingStatusId,
  handleToggleEmployeeStatus,

  showEmployeeForm,
  setShowEmployeeForm,
  editingEmployee,
  employeeFormError,
  savingEmployee,
  handleEmployeeFormSubmit,
  employeeForm,
  handleEmployeeFormChange,

  detailsLoading,
  detailsError,
  setDetailsError,
  selectedEmployee,
  setSelectedEmployee
}) => {

  // =====================================
  // AVAILABLE ROLES
  // =====================================

  const [availableRoles, setAvailableRoles] = useState([]);
  const [rolesLoading, setRolesLoading] = useState(false);
  const [rolesError, setRolesError] = useState('');

  // =====================================
  // AVAILABLE DEPARTMENTS
  // =====================================

  const [availableDepartments, setAvailableDepartments] = useState([]);
  const [departmentsLoading, setDepartmentsLoading] = useState(false);
  const [departmentsError, setDepartmentsError] = useState('');


  // =====================================
// DEPARTMENT-WISE DESIGNATIONS
// =====================================

const designationOptions = {
  IT: [
    "Software Developer",
    "Frontend Developer",
    "Backend Developer",
    "Full Stack Developer",
    "QA Engineer",
    "DevOps Engineer",
    "System Administrator",
    "Technical Lead"
  ],

  "OPERATION MANAGEMENT": [
    "Operations Executive",
    "Operations Manager",
    "Process Associate",
    "Team Lead",
    "Operations Analyst"
  ],

  "Software Development Department": [
    "Software Developer",
    "Frontend Developer",
    "Backend Developer",
    "Full Stack Developer",
    "Software Architect",
    "Technical Lead",
    "Project Lead"
  ]
};

const selectedDepartmentDesignations =
  designationOptions[employeeForm.department] || [];
  // =====================================
  // FETCH COMPANY ROLES
  // =====================================

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        setRolesLoading(true);
        setRolesError('');

        const response = await api.get('/admin/roles');

        setAvailableRoles(response.data.roles || []);

      } catch (error) {
        console.error('Failed to fetch roles:', error);

        setRolesError(
          error.response?.data?.message ||
          'Unable to load company roles.'
        );

      } finally {
        setRolesLoading(false);
      }
    };

    fetchRoles();
  }, []);

  // =====================================
  // FETCH COMPANY DEPARTMENTS
  // =====================================

  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        setDepartmentsLoading(true);
        setDepartmentsError('');

        const response = await api.get('/departments');

        const departments = response.data.departments || [];

        // Display only active departments
        setAvailableDepartments(
          departments.filter(
            department => department.status === 'Active'
          )
        );

      } catch (error) {
        console.error('Failed to fetch departments:', error);

        setDepartmentsError(
          error.response?.data?.message ||
          'Unable to load company departments.'
        );

      } finally {
        setDepartmentsLoading(false);
      }
    };

    fetchDepartments();
  }, []);

  return (
    <>
      {/* =====================================
          EMPLOYEE LIST
      ===================================== */}

      <section className="admin-panel">

        <div className="admin-panel-header">
          <div>
            <h2>Company Employees</h2>
            <p>
              Manage all employees registered under your company.
            </p>
          </div>

          <div className="admin-employee-toolbar">

            <button
              className="admin-primary-btn"
              onClick={handleAddEmployee}
            >
              + Add Employee
            </button>

            <button
              className="admin-outline-btn"
              onClick={fetchEmployees}
              disabled={employeeLoading}
            >
              {employeeLoading ? 'Loading...' : 'Refresh Employees'}
            </button>

          </div>
        </div>

        {employeeActionMessage && (
          <div className="admin-success-box">
            {employeeActionMessage}
          </div>
        )}

        {/* EMPLOYEE STATISTICS */}

        <div className="admin-stats-grid">

          <div className="admin-stat-card">
            <span>Total Employees</span>
            <h2>{employees.length}</h2>
          </div>

          <div className="admin-stat-card">
            <span>Active Employees</span>
            <h2 className="green-text">
              {employees.filter(
                emp => emp.status === 'active'
              ).length}
            </h2>
          </div>

          <div className="admin-stat-card">
            <span>Inactive / Pending</span>
            <h2 className="orange-text">
              {employees.filter(
                emp => emp.status !== 'active'
              ).length}
            </h2>
          </div>

        </div>

        {/* SEARCH AND FILTERS */}

        <div className="admin-employee-filters">

          <div className="admin-search-box">
            <span>⌕</span>

            <input
              type="text"
              placeholder="Search name, email, employee ID, department..."
              value={employeeSearch}
              onChange={e => setEmployeeSearch(e.target.value)}
            />
          </div>

          <select
            className="admin-status-filter"
            value={employeeStatusFilter}
            onChange={e => setEmployeeStatusFilter(e.target.value)}
          >
            <option value="all">All Employees</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="pending">Pending</option>
          </select>

          <button
            className="admin-outline-btn"
            onClick={() => {
              setEmployeeSearch('');
              setEmployeeStatusFilter('all');
            }}
          >
            Reset
          </button>

        </div>

        {/* LOADING */}

        {employeeLoading && (
          <p className="admin-loading">
            Loading company employees...
          </p>
        )}

        {/* ERROR */}

        {employeeError && (
          <div className="admin-error-box">
            {employeeError}
          </div>
        )}

        {/* EMPTY EMPLOYEES */}

        {!employeeLoading &&
          !employeeError &&
          employees.length === 0 && (
            <div className="admin-empty-state">
              <h3>No Employees Found</h3>
              <p>Add your first employee to get started.</p>
            </div>
          )}

        {/* NO SEARCH RESULTS */}

        {!employeeLoading &&
          !employeeError &&
          employees.length > 0 &&
          filteredEmployees.length === 0 && (
            <div className="admin-empty-state">
              <h3>No Matching Employees Found</h3>
              <p>
                Try another search or change the status filter.
              </p>
            </div>
          )}

        {/* EMPLOYEE TABLE */}

        {!employeeLoading &&
          !employeeError &&
          filteredEmployees.length > 0 && (

            <div className="admin-table-wrapper">

              <table className="admin-table">

                <thead>
                  <tr>
                    <th>Photo</th>
                    <th>Employee ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Department</th>
                    <th>Designation</th>
                    <th>Status</th>
                    <th>Profile</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>

                  {filteredEmployees.map(emp => (

                    <tr key={emp._id}>

                      <td>
                        {emp.profileImage ? (
                          <img
                            src={`http://localhost:5000${emp.profileImage}`}
                            alt={emp.fullName}
                            className="admin-employee-photo"
                          />
                        ) : (
                          <div className="admin-employee-avatar">
                            {(emp.fullName || 'E')
                              .charAt(0)
                              .toUpperCase()}
                          </div>
                        )}
                      </td>

                      <td>
                        {emp.employeeId || 'Not Generated'}
                      </td>

                      <td>
                        {emp.fullName || 'Profile Incomplete'}
                      </td>
                      <td>{emp.department || 'Not Assigned'}</td>

<td>{emp.designation || 'Not Assigned'}</td>
                      <td>
                        {emp.email || 'N/A'}
                      </td>

                      <td>
                        {emp.role || 'Worker'}
                      </td>

                      <td>
                        <span
                          className={`admin-employee-status ${emp.status || ''}`}
                        >
                          {emp.status || 'N/A'}
                        </span>
                      </td>

                      <td>
                        {emp.isProfileComplete
                          ? 'Completed'
                          : 'Incomplete'}
                      </td>

                      <td>

                        <div className="admin-employee-actions">

                          <button
                            className="admin-outline-btn"
                            onClick={() =>
                              fetchEmployeeDetails(emp._id)
                            }
                          >
                            View
                          </button>

                          <button
                            className="admin-edit-btn"
                            onClick={() => handleEditEmployee(emp)}
                          >
                            Edit
                          </button>

                          <button
                            className={
                              emp.status === 'active'
                                ? 'admin-deactivate-btn'
                                : 'admin-activate-btn'
                            }
                            disabled={updatingStatusId === emp._id}
                            onClick={() =>
                              handleToggleEmployeeStatus(emp)
                            }
                          >
                            {updatingStatusId === emp._id
                              ? 'Updating...'
                              : emp.status === 'active'
                                ? 'Deactivate'
                                : 'Activate'}
                          </button>

                        </div>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

      </section>

      {/* =====================================
          ADD / EDIT EMPLOYEE FORM
      ===================================== */}

      {showEmployeeForm && (

        <section className="admin-panel admin-employee-form-panel">

          <div className="admin-panel-header">

            <div>
              <h2>
                {editingEmployee
                  ? 'Edit Employee'
                  : 'Add New Employee'}
              </h2>

              <p>
                {editingEmployee
                  ? 'Update employee information.'
                  : 'Create a new employee under your company.'}
              </p>
            </div>

            <button
              className="admin-outline-btn"
              onClick={() => setShowEmployeeForm(false)}
              disabled={savingEmployee}
            >
              Close
            </button>

          </div>

          {employeeFormError && (
            <div className="admin-error-box">
              {employeeFormError}
            </div>
          )}

          <form
            className="admin-employee-form"
            onSubmit={handleEmployeeFormSubmit}
          >

            <div className="admin-form-grid">

              {/* FULL NAME */}

              <div className="admin-form-group">
                <label>Full Name *</label>

                <input
                  type="text"
                  name="fullName"
                  value={employeeForm.fullName}
                  onChange={handleEmployeeFormChange}
                  required
                  placeholder="Enter employee full name"
                />
              </div>

              {/* EMAIL */}

              <div className="admin-form-group">
                <label>Email *</label>

                <input
                  type="email"
                  name="email"
                  value={employeeForm.email}
                  onChange={handleEmployeeFormChange}
                  required
                  placeholder="employee@company.com"
                />
              </div>

              {/* PASSWORD */}

              {!editingEmployee && (
                <div className="admin-form-group">
                  <label>Initial Password *</label>

                  <input
                    type="password"
                    name="password"
                    value={employeeForm.password}
                    onChange={handleEmployeeFormChange}
                    required
                    minLength={8}
                    placeholder="Set employee password"
                  />
                </div>
              )}

              {/* DYNAMIC ROLE DROPDOWN */}

              <div className="admin-form-group">

                <label>Role *</label>

                <select
                  name="role"
                  value={employeeForm.role}
                  onChange={handleEmployeeFormChange}
                  required
                  disabled={rolesLoading}
                >

                  <option value="">
                    {rolesLoading
                      ? 'Loading roles...'
                      : 'Select Role'}
                  </option>

                  {availableRoles.map(role => (

                    <option
                      key={role._id}
                      value={role.roleName}
                    >
                      {role.roleName}
                      {role.isSystemRole
                        ? ' (System)'
                        : ' (Custom)'}
                    </option>

                  ))}

                </select>

                {rolesError && (
                  <small className="admin-error-text">
                    {rolesError}
                  </small>
                )}

                {!rolesLoading &&
                  !rolesError &&
                  availableRoles.length === 0 && (
                    <small>No roles available.</small>
                  )}

              </div>

              {/* DYNAMIC DEPARTMENT DROPDOWN */}

              <div className="admin-form-group">

                <label>Department</label>

                <select
                  name="department"
                  value={employeeForm.department}
                  onChange={handleEmployeeFormChange}
                  disabled={departmentsLoading}
                >

                  <option value="">
                    {departmentsLoading
                      ? 'Loading departments...'
                      : 'Select Department'}
                  </option>

                  {availableDepartments.map(department => (

                    <option
                      key={department._id}
                      value={department.departmentName}
                    >
                      {department.departmentName}
                    </option>

                  ))}

                </select>

                {departmentsError && (
                  <small className="admin-error-text">
                    {departmentsError}
                  </small>
                )}

                {!departmentsLoading &&
                  !departmentsError &&
                  availableDepartments.length === 0 && (
                    <small>
                      No active departments available.
                    </small>
                  )}

              </div>

              {/* DESIGNATION */}

              {/* DESIGNATION */}

{/* DYNAMIC DESIGNATION */}

<div className="admin-form-group">

  <label>Designation</label>

  {selectedDepartmentDesignations.length > 0 ? (

    <select
      name="designation"
      value={employeeForm.designation}
      onChange={handleEmployeeFormChange}
      disabled={!employeeForm.department}
    >

      <option value="">Select Designation</option>

      {selectedDepartmentDesignations.map((designation) => (

        <option key={designation} value={designation}>
          {designation}
        </option>

      ))}

    </select>

  ) : (

    <input
      type="text"
      name="designation"
      value={employeeForm.designation}
      onChange={handleEmployeeFormChange}
      placeholder={
        employeeForm.department
          ? "Enter custom designation"
          : "Select department first"
      }
      disabled={!employeeForm.department}
    />

  )}

</div>

              {/* JOINING DATE */}

              <div className="admin-form-group">

                <label>Joining Date</label>

                <input
                  type="date"
                  name="joiningDate"
                  value={employeeForm.joiningDate}
                  onChange={handleEmployeeFormChange}
                />

              </div>

              {/* PHONE NUMBER */}

              <div className="admin-form-group">

                <label>Phone Number</label>

                <input
                  type="tel"
                  name="phoneNumber"
                  value={employeeForm.phoneNumber}
                  onChange={handleEmployeeFormChange}
                  placeholder="Enter phone number"
                />

              </div>

            </div>

            {/* FORM ACTIONS */}

            <div className="admin-form-actions">

              <button
                type="submit"
                className="admin-primary-btn"
                disabled={savingEmployee}
              >
                {savingEmployee
                  ? 'Saving...'
                  : editingEmployee
                    ? 'Update Employee'
                    : 'Create Employee'}
              </button>

              <button
                type="button"
                className="admin-outline-btn"
                onClick={() => setShowEmployeeForm(false)}
                disabled={savingEmployee}
              >
                Cancel
              </button>

            </div>

          </form>

        </section>

      )}

      {/* =====================================
          SELECTED EMPLOYEE FULL DETAILS
      ===================================== */}

      {(detailsLoading || detailsError || selectedEmployee) && (

        <section className="admin-panel admin-employee-details">

          <div className="admin-panel-header">

            <h2>Employee Full Details</h2>

            <button
              className="admin-outline-btn"
              onClick={() => {
                setSelectedEmployee(null);
                setDetailsError('');
              }}
            >
              Close Details
            </button>

          </div>

          {detailsLoading && (
            <p className="admin-loading">
              Loading employee details...
            </p>
          )}

          {detailsError && (
            <div className="admin-error-box">
              {detailsError}
            </div>
          )}

          {selectedEmployee && (

            <>

              {/* EMPLOYEE PROFILE HEADER */}

              <div className="admin-employee-details-header">

                {selectedEmployee.profileImage ? (

                  <img
                    src={`http://localhost:5000${selectedEmployee.profileImage}`}
                    alt={selectedEmployee.fullName}
                    className="admin-employee-large-photo"
                  />

                ) : (

                  <div className="admin-employee-large-avatar">
                    {(selectedEmployee.fullName || 'E')
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                )}

                <div>

                  <h3>
                    {selectedEmployee.fullName ||
                      'Employee Name Not Set'}
                  </h3>

                  <p>
                    {selectedEmployee.employeeId ||
                      'Employee ID Not Generated'}
                  </p>

                  <span
                    className={`admin-employee-status ${selectedEmployee.status || ''}`}
                  >
                    {selectedEmployee.status || 'N/A'}
                  </span>

                </div>

              </div>

              {/* EMPLOYEE DETAILS */}

              <div className="admin-employee-details-grid">

                <div>
                  <strong>Full Name</strong>
                  <span>
                    {selectedEmployee.fullName || 'N/A'}
                  </span>
                </div>

                <div>
                  <strong>Employee ID</strong>
                  <span>
                    {selectedEmployee.employeeId || 'N/A'}
                  </span>
                </div>

                <div>
                  <strong>Username</strong>
                  <span>
                    {selectedEmployee.username || 'N/A'}
                  </span>
                </div>

                <div>
                  <strong>Email</strong>
                  <span>
                    {selectedEmployee.email || 'N/A'}
                  </span>
                </div>

                <div>
                  <strong>Phone Number</strong>
                  <span>
                    {selectedEmployee.phoneNumber || 'N/A'}
                  </span>
                </div>

                <div>
                  <strong>Date of Birth</strong>
                  <span>
                    {selectedEmployee.dateOfBirth
                      ? new Date(
                          selectedEmployee.dateOfBirth
                        ).toLocaleDateString()
                      : 'N/A'}
                  </span>
                </div>

                <div>
                  <strong>Gender</strong>
                  <span>
                    {selectedEmployee.gender || 'N/A'}
                  </span>
                </div>

                <div>
                  <strong>Address</strong>
                  <span>
                    {selectedEmployee.address || 'N/A'}
                  </span>
                </div>

                <div>
                  <strong>Role</strong>
                  <span>
                    {selectedEmployee.role || 'N/A'}
                  </span>
                </div>

                <div>
                  <strong>Department</strong>
                  <span>
                    {selectedEmployee.department || 'Not Assigned'}
                  </span>
                </div>

                <div>
                  <strong>Designation</strong>
                  <span>
                    {selectedEmployee.designation || 'Not Assigned'}
                  </span>
                </div>

                <div>
                  <strong>Joining Date</strong>
                  <span>
                    {selectedEmployee.joiningDate
                      ? new Date(
                          selectedEmployee.joiningDate
                        ).toLocaleDateString()
                      : 'Not Assigned'}
                  </span>
                </div>

                <div>
                  <strong>Profile Completion</strong>
                  <span>
                    {selectedEmployee.isProfileComplete
                      ? 'Completed'
                      : 'Incomplete'}
                  </span>
                </div>

                <div>
                  <strong>GitHub</strong>
                  <span>
                    {selectedEmployee.githubUrl ? (

                      <a
                        href={selectedEmployee.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View GitHub Profile
                      </a>

                    ) : 'N/A'}
                  </span>
                </div>

                <div>
                  <strong>LinkedIn</strong>
                  <span>
                    {selectedEmployee.linkedinUrl ? (

                      <a
                        href={selectedEmployee.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View LinkedIn Profile
                      </a>

                    ) : 'N/A'}
                  </span>
                </div>

                <div>
                  <strong>Registered At</strong>
                  <span>
                    {selectedEmployee.createdAt
                      ? new Date(
                          selectedEmployee.createdAt
                        ).toLocaleString()
                      : 'N/A'}
                  </span>
                </div>

                <div>
                  <strong>Last Updated</strong>
                  <span>
                    {selectedEmployee.updatedAt
                      ? new Date(
                          selectedEmployee.updatedAt
                        ).toLocaleString()
                      : 'N/A'}
                  </span>
                </div>

              </div>

            </>

          )}

        </section>

      )}

    </>
  );
};

export default EmployeeManagement;
