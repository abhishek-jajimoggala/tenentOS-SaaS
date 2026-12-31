
import React from "react";
import {
  Building2,
  Fingerprint,
  Globe2,
  ArrowUpRight,
} from "lucide-react";

const EmployeeCompanyInfo = ({ tenant }) => {
  const companyDetails = [
    {
      label: "Company Name",
      value: tenant?.companyName || "Not Available",
      icon: Building2,
      color: "company-purple",
    },
    {
      label: "Tenant ID",
      value: tenant?.tenantId || "Not Available",
      icon: Fingerprint,
      color: "company-blue",
    },
    {
      label: "Workspace",
      value: tenant?.subdomain || "Not Available",
      icon: Globe2,
      color: "company-green",
    },
  ];

  return (
    <section className="employee-company-section">
      <div className="employee-panel-heading">
        <div>
          <h2>Company Information</h2>
          <p>Your organization and workspace details</p>
        </div>

        <div className="company-heading-icon">
          <Building2 size={22} />
        </div>
      </div>

      <div className="employee-company-details">
        {companyDetails.map((item) => {
          const Icon = item.icon;

          return (
            <div className="company-detail-item" key={item.label}>
              <div className={`company-detail-icon ${item.color}`}>
                <Icon size={21} />
              </div>

              <div className="company-detail-content">
                <span>{item.label}</span>
                <strong title={item.value}>{item.value}</strong>
              </div>

              <ArrowUpRight
                className="company-detail-arrow"
                size={17}
              />
            </div>
          );
        })}
      </div>

      <div className="company-footer">
        <span className="company-status-dot"></span>
        <span>Organization workspace information</span>
      </div>
    </section>
  );
};

export default EmployeeCompanyInfo;
