
import React from "react";
import "../../css/AdminDashboard.css";

const menuItems = [
  { name: "Dashboard", icon: "⌂" },
  { name: "Employees", icon: "♙" },
  { name: "Leave Requests", icon: "▣" },
  { name: "Tasks", icon: "☑" },
  { name: "Roles & Permissions", icon: "♢" },
  { name: "Billing & Invoices", icon: "₹" },
  { name: "Departments", icon: "▤" },
  { name: "Projects", icon: "▥" },
  { name: "Reports", icon: "▧" },
  { name: "Profile", icon: "♙" },
  { name: "Settings", icon: "⚙" },
];

const AdminSidebar = ({
  activePage,
  setActivePage,
  logo,
  logoUrl,
  companyName,
  adminName,
  handleLogout,
  API_ORIGIN,
}) => {
  const companyLogo = logo || logoUrl;

  const logoSrc = companyLogo
    ? companyLogo.startsWith("http")
      ? companyLogo
      : `${API_ORIGIN}${companyLogo}`
    : null;

  return (
    <aside className="admin-sidebar">

      {/* COMPANY BRAND */}
      <div className="admin-brand">

        <div className="admin-brand-icon">
          {logoSrc ? (
            <img
              src={logoSrc}
              alt="Company Logo"
              className="admin-company-logo"
            />
          ) : (
            <span>
              {(companyName || "T").charAt(0).toUpperCase()}
            </span>
          )}
        </div>

        <div className="admin-brand-details">
          <h2 title={companyName || "TenantOS"}>
            {companyName || "TenantOS"}
          </h2>
          <span>Company Workspace</span>
        </div>

      </div>

      <div className="admin-sidebar-divider"></div>

      {/* SIDEBAR MENU */}
      <div className="admin-sidebar-menu-wrapper">

        <p className="admin-sidebar-label">
          ADMIN PANEL
        </p>

        <nav className="admin-menu">
          {menuItems.map((item) => (
            <button
              key={item.name}
              type="button"
              className={`admin-menu-item ${
                activePage === item.name ? "active" : ""
              }`}
              onClick={() => setActivePage(item.name)}
            >
              <span className="admin-menu-icon">
                {item.icon}
              </span>

              <span className="admin-menu-text">
                {item.name}
              </span>
            </button>
          ))}
        </nav>

      </div>

      {/* BOTTOM USER SECTION */}
      <div className="admin-sidebar-bottom">

        <div className="admin-sidebar-user">

          <div className="admin-avatar">
            {(adminName || "A").charAt(0).toUpperCase()}
          </div>

          <div className="admin-sidebar-user-details">
            <strong>{adminName || "Company Admin"}</strong>
            <span>Company Administrator</span>
          </div>

        </div>

        <button
          type="button"
          className="admin-logout-btn"
          onClick={handleLogout}
        >
          <span>⇥</span>
          Logout
        </button>

      </div>

    </aside>
  );
};

export default AdminSidebar;
