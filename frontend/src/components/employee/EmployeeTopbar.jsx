
import React from "react";

const EmployeeTopbar = ({
  activePage,
  tenant,
  employeeName,
  sidebarOpen,
  setSidebarOpen,
}) => {
  const displayName = employeeName?.trim() || "Employee";
  const firstLetter = displayName.charAt(0).toUpperCase();

  return (
    <header className="employee-topbar">
      {/* Left Section */}
      <div className="employee-topbar-left">
        <button
          type="button"
          className="employee-mobile-menu"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-label="Toggle sidebar menu"
        >
          ☰
        </button>

        <div className="employee-breadcrumb">
          <span>Workspace</span>
          <span className="employee-breadcrumb-separator">/</span>
          <strong>{activePage || "Dashboard"}</strong>
        </div>
      </div>

      {/* Right Section */}
      <div className="employee-topbar-right">
        <div className="employee-company-chip">
          <span className="employee-company-dot"></span>
          <span className="employee-company-name">
            {tenant?.companyName || "My Company"}
          </span>
        </div>

        <div className="employee-topbar-divider"></div>

        <div className="employee-profile-info">
          <div className="employee-profile-details">
            <span className="employee-profile-name">
              {displayName}
            </span>
            <span className="employee-profile-role">
              Employee
            </span>
          </div>

          <div
            className="employee-topbar-avatar"
            title={displayName}
          >
            {firstLetter}
          </div>
        </div>
      </div>
    </header>
  );
};

export default EmployeeTopbar;
