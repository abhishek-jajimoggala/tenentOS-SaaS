
import React from "react";

import EmployeeQuickAccess from "./EmployeeQuickAccess";
import EmployeeCompanyInfo from "./EmployeeCompanyInfo";
import EmployeeProfileCard from "./EmployeeProfileCard";
import EmployeeOverviewCards from "./EmployeeOverviewCards";
import EmployeeWelcomeBanner from "./EmployeeWelcomBanner";

// =====================================
// EMPLOYEE DASHBOARD HOME
// =====================================

const EmployeeDashboardHome = ({
  employeeName,
  employeeId,
  profileComplete,
  tenant,
  employee,
  navigate,
  handleProfile,
  handleMenuClick,
}) => {
  const displayName =
    employee?.fullName || employeeName || "Employee";

  const employeeRole = String(employee?.role || "")
    .toLowerCase()
    .trim();

  const isViewer = employeeRole === "viewer";

  // =====================================
  // HELPER FUNCTIONS
  // =====================================

  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "N/A";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getDisplayValue = (value) => {
    if (!value) return "N/A";

    if (typeof value === "object") {
      return (
        value.departmentName ||
        value.designationName ||
        value.name ||
        value.title ||
        "N/A"
      );
    }

    return value;
  };

  // Dashboard summary data should come from backend.
  // Until APIs are connected, show N/A instead of fake counts.

  const summary = employee?.dashboardSummary || {};

  const overviewCards = [
    {
      title: "Attendance",
      value: summary.attendanceDays ?? "N/A",
      subtitle: "Attendance days",
      icon: "◷",
      color: "blue",
    },
    {
      title: "My Leaves",
      value: summary.leaveCount ?? "N/A",
      subtitle: "Leave records",
      icon: "▤",
      color: "green",
    },
    {
      title: "My Tasks",
      value: summary.taskCount ?? "N/A",
      subtitle: "Assigned tasks",
      icon: "✓",
      color: "purple",
    },
    {
      title: "Company Employees",
      value: summary.employeeCount ?? "N/A",
      subtitle: "Total employees",
      icon: "♧",
      color: "orange",
    },
  ];

  const employeeDetails = [
    {
      label: "Employee ID",
      value: employee?.employeeId || employeeId,
    },
    {
      label: "Employee Name",
      value: displayName,
    },
    {
      label: "Email",
      value: employee?.email || employee?.username,
    },
    {
      label: "Phone Number",
      value: employee?.phoneNumber,
    },
    {
      label: "Department",
      value: getDisplayValue(employee?.department),
    },
    {
      label: "Designation",
      value: getDisplayValue(employee?.designation),
    },
    {
      label: "Joining Date",
      value: formatDate(employee?.joiningDate),
    },
    {
      label: "Role",
      value: employee?.role,
    },
  ];

  return (
    <div className="employee-page-body">

      {isViewer ? (

        // =====================================
        // VIEWER DASHBOARD
        // =====================================

        <div className="viewer-dashboard">

          {/* WELCOME BANNER */}

          <section className="viewer-welcome-banner">
            <div>
              <span>EMPLOYEE WORKSPACE</span>

              <h1>Welcome back, {displayName}!</h1>

              <p>
                Here's an overview of your employee workspace.
              </p>
            </div>

            <div className="viewer-welcome-avatar">
              {displayName.charAt(0).toUpperCase()}
            </div>
          </section>

          {/* OVERVIEW */}

          <section className="viewer-dashboard-section">

            <div className="viewer-section-heading">
              <div>
                <h2>My Overview</h2>
                <p>Your attendance, leaves and task summary.</p>
              </div>
            </div>

            <div className="viewer-overview-grid">

              {overviewCards.map((card) => (
                <div
                  className={`viewer-overview-card ${card.color}`}
                  key={card.title}
                >
                  <div className="viewer-overview-card-top">
                    <div className="viewer-overview-icon">
                      {card.icon}
                    </div>
                  </div>

                  <h3>{card.value}</h3>

                  <strong>{card.title}</strong>

                  <p>{card.subtitle}</p>
                </div>
              ))}

            </div>

          </section>

          {/* EMPLOYEE DETAILS */}

          <section className="viewer-dashboard-section">

            <div className="viewer-section-heading">
              <div>
                <h2>My Employee Details</h2>
                <p>Your registered company information.</p>
              </div>

              <button
                type="button"
                className="viewer-view-profile-btn"
                onClick={() => handleMenuClick("Profile")}
              >
                View Profile →
              </button>
            </div>

            <div className="viewer-employee-details-card">

              <div className="viewer-employee-details-grid">

                {employeeDetails.map((item) => (
                  <div
                    className="viewer-employee-detail"
                    key={item.label}
                  >
                    <span>{item.label}</span>
                    <strong>
                      {getDisplayValue(item.value)}
                    </strong>
                  </div>
                ))}

              </div>

            </div>

          </section>

          {/* ATTENDANCE, TASKS AND LEAVES */}

          <section className="viewer-dashboard-section">

            <div className="viewer-section-heading">
              <div>
                <h2>My Workspace</h2>
                <p>Quick access to your employee information.</p>
              </div>
            </div>

            <div className="viewer-workspace-grid">

              <button
                type="button"
                className="viewer-workspace-card"
                onClick={() => handleMenuClick("My Attendance")}
              >
                <span className="viewer-workspace-icon attendance">
                  ◷
                </span>

                <div>
                  <h3>My Attendance</h3>
                  <p>View your attendance records.</p>
                </div>

                <span className="viewer-workspace-arrow">→</span>
              </button>

              <button
                type="button"
                className="viewer-workspace-card"
                onClick={() => handleMenuClick("My Leaves")}
              >
                <span className="viewer-workspace-icon leaves">
                  ▤
                </span>

                <div>
                  <h3>My Leaves</h3>
                  <p>View leave history and status.</p>
                </div>

                <span className="viewer-workspace-arrow">→</span>
              </button>

              <button
                type="button"
                className="viewer-workspace-card"
                onClick={() => handleMenuClick("My Tasks")}
              >
                <span className="viewer-workspace-icon tasks">
                  ✓
                </span>

                <div>
                  <h3>My Tasks</h3>
                  <p>View your assigned tasks.</p>
                </div>

                <span className="viewer-workspace-arrow">→</span>
              </button>

              <button
                type="button"
                className="viewer-workspace-card"
                onClick={() => handleMenuClick("Company Employees")}
              >
                <span className="viewer-workspace-icon employees">
                  ♧
                </span>

                <div>
                  <h3>Company Employees</h3>
                  <p>View your company employees.</p>
                </div>

                <span className="viewer-workspace-arrow">→</span>
              </button>

            </div>

          </section>

          {/* RECENT ACTIVITY */}

          <section className="viewer-dashboard-section">

            <div className="viewer-section-heading">
              <div>
                <h2>Recent Activity</h2>
                <p>Your latest employee activities.</p>
              </div>
            </div>

            <div className="viewer-activity-card">
              <div className="viewer-activity-icon">◷</div>

              <div>
                <h3>Activity information</h3>
                <p>
                  Your recent attendance, task and leave
                  activities will appear here.
                </p>
              </div>

            </div>

          </section>

        </div>

      ) : (

        // =====================================
        // NORMAL EMPLOYEE DASHBOARD
        // =====================================

        <>
          <EmployeeWelcomeBanner
            employeeName={displayName}
          />

          <section className="employee-section-heading">
            <div>
              <h2>Overview</h2>
              <p>Your employee account at a glance</p>
            </div>
          </section>

          <EmployeeOverviewCards
            employeeId={employeeId}
            profileComplete={profileComplete}
          />

          <div className="employee-content-grid">

            <EmployeeCompanyInfo tenant={tenant} />

            <EmployeeProfileCard
              employeeName={displayName}
              profileComplete={profileComplete}
              tenant={tenant}
              employee={employee}
              navigate={navigate}
              handleProfile={handleProfile}
              isViewer={false}
            />

          </div>

          <EmployeeQuickAccess
            handleMenuClick={handleMenuClick}
          />
        </>

      )}

    </div>
  );
};

export default EmployeeDashboardHome;
