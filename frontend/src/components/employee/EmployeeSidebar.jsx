
import React, { useState, useEffect } from "react";

const menuItems = [
  { name: "Dashboard", icon: "▦" },
  { name: "My Projects", icon: "▣" },
  { name: "Attendance", icon: "◷" },
  { name: "Leave Request", icon: "▤" },
  { name: "My Tasks", icon: "✓" },
  { name: "Profile", icon: "♙" },
  { name: "Reports", icon: "▥" },
  { name: "Settings", icon: "⚙" },
];

const EmployeeSidebar = ({
  activePage,
  onMenuClick,
  sidebarOpen,
  onClose,
  onLogout,
  companyLogo,
  companyName,
}) => {
  const [logoError, setLogoError] = useState(false);

  useEffect(() => {
    setLogoError(false);
  }, [companyLogo]);

  return (
    <>
      {sidebarOpen && (
        <div
          className="employee-sidebar-overlay"
          onClick={onClose}
        />
      )}

      <aside
        className={`employee-sidebar ${
          sidebarOpen ? "sidebar-open" : ""
        }`}
      >
        {/* COMPANY BRAND */}
        <div className="employee-sidebar-brand">
          <div className="employee-brand-logo">
            {companyLogo && !logoError ? (
              <img
                src={companyLogo}
                alt={`${companyName || "Company"} logo`}
                className="employee-company-logo-image"
                onError={() => setLogoError(true)}
              />
            ) : (
              <span>
                {companyName
                  ? companyName.charAt(0).toUpperCase()
                  : "T"}
              </span>
            )}
          </div>

          <div className="employee-sidebar-company-info">
            <h2 title={companyName || "TenantOS"}>
              {companyName || "TenantOS"}
            </h2>
            <p>Employee Workspace</p>
          </div>
        </div>

        {/* MENU LABEL */}
        <div className="employee-sidebar-label">
          WORKSPACE
        </div>

        {/* MENU ITEMS */}
        <nav className="employee-sidebar-menu">
          {menuItems.map((item) => (
            <button
              key={item.name}
              type="button"
              className={`employee-menu-item ${
                activePage === item.name ? "active" : ""
              }`}
              onClick={() => onMenuClick(item.name)}
            >
              <span className="employee-menu-icon">
                {item.icon}
              </span>

              <span>{item.name}</span>

              {activePage === item.name && (
                <span className="employee-menu-active-dot" />
              )}
            </button>
          ))}
        </nav>

        {/* BOTTOM SECTION */}
        <div className="employee-sidebar-bottom">
          <div className="employee-sidebar-help">
            <div className="employee-help-icon">?</div>

            <div>
              <h4>Need help?</h4>
              <p>Contact your administrator</p>
            </div>
          </div>

          <button
            type="button"
            className="employee-logout-button"
            onClick={onLogout}
          >
            <span>↪</span>
            Logout
          </button>
        </div>
      </aside>
    </>
  );
};

export default EmployeeSidebar;
