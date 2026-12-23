
import React from "react";

const EmployeeProfileCard = ({
  employeeName,
  profileComplete,
  tenant,
  employee,
  navigate,
  handleProfile,
}) => {
  const displayName = employeeName || "Employee";

  return (
    <section className="employee-profile-section">

      <div className="employee-profile-info">

        <div className="employee-profile-icon">
          {displayName.charAt(0).toUpperCase()}
        </div>

        <div>
          <span className="employee-eyebrow">
            MY ACCOUNT
          </span>

          <h2>{displayName}</h2>
          <p>Employee Workspace</p>
        </div>

      </div>

      <div className="employee-profile-progress">

        <div className="employee-progress-heading">
          <span>Profile completion</span>

          <strong>
            {profileComplete ? "100%" : "Incomplete"}
          </strong>
        </div>

        <div className="employee-progress-track">
          <div
            style={{
              width: profileComplete ? "100%" : "35%",
            }}
          ></div>
        </div>

      </div>

      {!profileComplete && (
        <button
          type="button"
          className="employee-primary-button"
          onClick={() =>
            navigate("/employee-complete-profile", {
              state: {
                tenant,
                employee,
              },
            })
          }
        >
          Complete Profile →
        </button>
      )}

      <button
        type="button"
        className="employee-secondary-button"
        onClick={handleProfile}
      >
        View My Profile →
      </button>

    </section>
  );
};

export default EmployeeProfileCard;
