
import React from "react";

const EmployeeOverviewCards = ({
  employeeId,
  profileComplete,
}) => {
  return (
    <section className="employee-dashboard-cards">

      {/* EMPLOYEE ID */}
      <div className="employee-info-card">
        <div className="employee-card-icon employee-icon-blue">
          ♙
        </div>

        <div>
          <p>Employee ID</p>
          <h3>{employeeId}</h3>

          <span className="employee-card-caption">
            Your account identifier
          </span>
        </div>
      </div>

      {/* ACCOUNT TYPE */}
      <div className="employee-info-card">
        <div className="employee-card-icon employee-icon-purple">
          ▣
        </div>

        <div>
          <p>Account Type</p>
          <h3>Employee</h3>

          <span className="employee-card-caption">
            Workspace access
          </span>
        </div>
      </div>

      {/* PROFILE STATUS */}
      <div className="employee-info-card">
        <div
          className={`employee-card-icon ${
            profileComplete
              ? "employee-icon-green"
              : "employee-icon-orange"
          }`}
        >
          {profileComplete ? "✓" : "◷"}
        </div>

        <div>
          <p>Profile Status</p>

          <h3
            className={
              profileComplete
                ? "profile-complete"
                : "profile-incomplete"
            }
          >
            {profileComplete ? "Completed" : "Incomplete"}
          </h3>

          <span className="employee-card-caption">
            {profileComplete
              ? "Account information ready"
              : "Action required"}
          </span>
        </div>
      </div>

    </section>
  );
};

export default EmployeeOverviewCards;
