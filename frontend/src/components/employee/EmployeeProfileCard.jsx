
import React from "react";

const EmployeeProfileCard = ({
  employeeName,
  profileComplete,
  tenant,
  employee,
  navigate,
  handleProfile,
  isViewer = false,
}) => {
  const displayName =
    employee?.fullName || employeeName || "Employee";

  const formatDate = (date) => {
    if (!date) return "Not Available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not Available";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getValue = (value) => value || "Not Available";

  const personalDetails = [
    { label: "Full Name", value: displayName },
    { label: "Date of Birth", value: formatDate(employee?.dateOfBirth) },
    { label: "Gender", value: getValue(employee?.gender) },
    { label: "Employee ID", value: getValue(employee?.employeeId) },
  ];

  const workDetails = [
    { label: "Department", value: getValue(employee?.department) },
    { label: "Designation", value: getValue(employee?.designation) },
    { label: "Employee Role", value: getValue(employee?.role) },
    { label: "Joining Date", value: formatDate(employee?.joiningDate) },
    { label: "Employment Status", value: getValue(employee?.status) },
  ];

  const contactDetails = [
    { label: "Official Email", value: getValue(employee?.email || employee?.username) },
    { label: "Phone Number", value: getValue(employee?.phoneNumber) },
    { label: "Address", value: getValue(employee?.address) },
  ];

  const renderDetails = (items) => (
    <div className="profile-detail-grid">
      {items.map((item) => (
        <div className="profile-detail-item" key={item.label}>
          <span>{item.label}</span>
          <strong>{item.value}</strong>
        </div>
      ))}
    </div>
  );

  return (
    <div className="modern-employee-profile">

      {/* PROFILE HEADER */}

      <section className="modern-profile-header">
        <div className="modern-profile-avatar">
          {employee?.profileImage ? (
            <img
              src={employee.profileImage}
              alt={displayName}
            />
          ) : (
            displayName.charAt(0).toUpperCase()
          )}
        </div>

        <div className="modern-profile-heading">
          <span className="profile-overline">EMPLOYEE PROFILE</span>

          <h2>{displayName}</h2>

          <p>
            {employee?.designation || "Employee"}
            {employee?.department
              ? ` • ${employee.department}`
              : ""}
          </p>

          <div className="modern-profile-badges">
            <span className="profile-status-badge">
              <span></span>
              {employee?.status || "Active"}
            </span>

            <span className="profile-role-badge">
              {employee?.role || "Employee"}
            </span>
          </div>
        </div>

        <div className="modern-profile-company">
          <span>COMPANY</span>
          <strong>{tenant?.companyName || "TenantOS"}</strong>
          <small>Employee Workspace</small>
        </div>
      </section>

      {/* PROFILE COMPLETION */}

      <section className="modern-profile-completion">
        <div>
          <span>Profile Completion</span>
          <strong>{profileComplete ? "100%" : "Incomplete"}</strong>
        </div>

        <div className="modern-profile-progress-track">
          <div
            style={{
              width: profileComplete ? "100%" : "35%",
            }}
          />
        </div>
      </section>

      {/* PERSONAL INFORMATION */}

      <section className="modern-profile-card">
        <div className="modern-profile-card-heading">
          <div className="profile-section-icon">♙</div>
          <div>
            <h3>Personal Information</h3>
            <p>Your basic employee information</p>
          </div>
        </div>

        {renderDetails(personalDetails)}
      </section>

      {/* WORK INFORMATION */}

      <section className="modern-profile-card">
        <div className="modern-profile-card-heading">
          <div className="profile-section-icon">▣</div>
          <div>
            <h3>Work Information</h3>
            <p>Your company and employment details</p>
          </div>
        </div>

        {renderDetails(workDetails)}
      </section>

      {/* CONTACT INFORMATION */}

      <section className="modern-profile-card">
        <div className="modern-profile-card-heading">
          <div className="profile-section-icon">✉</div>
          <div>
            <h3>Contact Information</h3>
            <p>Your registered contact details</p>
          </div>
        </div>

        {renderDetails(contactDetails)}
      </section>

      {/* NORMAL EMPLOYEE ACTIONS */}

      {!isViewer && !profileComplete && (
        <button
          type="button"
          className="employee-primary-button"
          onClick={() =>
            navigate("/employee-complete-profile", {
              state: { tenant, employee },
            })
          }
        >
          Complete Profile →
        </button>
      )}

    </div>
  );
};

export default EmployeeProfileCard;
