
import React from "react";

const EmployeeCompanyInfo = ({ tenant }) => {
  return (
    <section className="employee-company-section">

      <div className="employee-panel-heading">
        <div>
          <h2>Company Information</h2>
          <p>Your workspace details</p>
        </div>

        <span className="employee-panel-icon">
          ▤
        </span>
      </div>

      <div className="employee-company-details">

        <div>
          <span>Company Name</span>
          <strong>
            {tenant?.companyName || "Not Available"}
          </strong>
        </div>

        <div>
          <span>Tenant ID</span>
          <strong>
            {tenant?.tenantId || "Not Available"}
          </strong>
        </div>

        <div>
          <span>Workspace</span>
          <strong>
            {tenant?.subdomain || "Not Available"}
          </strong>
        </div>

      </div>

    </section>
  );
};

export default EmployeeCompanyInfo;
