
import React from "react";

import EmployeeQuickAccess from "./EmployeeQuickAccess";
import EmployeeCompanyInfo from "./EmployeeCompanyInfo";
import EmployeeProfileCard from "./EmployeeProfileCard";
import EmployeeOverviewCards from "./EmployeeOverviewCards";
import EmployeeWelcomeBanner from "./EmployeeWelcomBanner";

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
  const displayName = employeeName || "Employee";

  return (
    <div className="employee-page-body">

      {/* WELCOME BANNER */}
      <EmployeeWelcomeBanner
        employeeName={displayName}
      />

      {/* OVERVIEW */}
      <section className="employee-section-heading">
        <div>
          <h2>Overview</h2>
          <p>Your employee account at a glance</p>
        </div>

        <span className="employee-date-chip">
          ◷{" "}
          {new Date().toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
        </span>
      </section>

      {/* DASHBOARD CARDS */}
      <EmployeeOverviewCards
        employeeId={employeeId}
        profileComplete={profileComplete}
      />

      {/* COMPANY AND PROFILE GRID */}
      <div className="employee-content-grid">

        <EmployeeCompanyInfo
          tenant={tenant}
        />

        <EmployeeProfileCard
          employeeName={displayName}
          profileComplete={profileComplete}
          tenant={tenant}
          employee={employee}
          navigate={navigate}
          handleProfile={handleProfile}
        />

      </div>

      {/* QUICK ACCESS */}
      <EmployeeQuickAccess
        handleMenuClick={handleMenuClick}
      />

    </div>
  );
};

export default EmployeeDashboardHome;
