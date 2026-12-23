import React from "react";

const EmployeeWelcomeBanner = ({ employeeName }) => {
  const displayName = employeeName || "Employee";

  return (
    <section className="employee-welcome-banner">
      <div className="employee-welcome-text">
        <span className="employee-eyebrow">
          EMPLOYEE WORKSPACE
        </span>

        <h1>
          Good day, {displayName}! <span>👋</span>
        </h1>

        <p>
          Welcome back! Here's what's happening
          in your workspace today.
        </p>

        <div className="employee-welcome-status">
          <span className="employee-status-dot"></span>
          Your workspace is ready
        </div>
      </div>

      <div className="employee-welcome-art">
        <div className="employee-art-circle"></div>

        <div className="employee-art-card">
          <span>✦</span>
          <strong>Stay productive</strong>
          <small>Make today count</small>
        </div>

        <div className="employee-art-emoji">
          🚀
        </div>
      </div>
    </section>
  );
};

export default EmployeeWelcomeBanner;