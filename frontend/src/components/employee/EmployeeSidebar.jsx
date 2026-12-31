
import React, { useState, useEffect } from "react";

// =====================================
// ROLE BASED MENU ITEMS
// =====================================

const roleMenus = {
  admin: [
    { name: "Dashboard", icon: "▦" },
    { name: "My Projects", icon: "▣", permission: "view_projects" },
    { name: "Attendance", icon: "◷", permission: "view_attendance" },
    { name: "Leave Request", icon: "▤", permission: "view_leave_requests" },
    { name: "My Tasks", icon: "✓", permission: "view_tasks" },
    { name: "Profile", icon: "♙" },
    { name: "Reports", icon: "▥", permission: "view_reports" },
    { name: "Departments", icon: "▤", permission: "view_departments" },
    { name: "Roles & Permissions", icon: "⚙", permission: "manage_roles" },
    { name: "Settings", icon: "⚙" }
  ],

  manager: [
  { name: "Dashboard", icon: "▦" },
  { name: "My Projects", icon: "▣", permission: "view_projects" },
  { name: "Attendance", icon: "◷", permission: "view_attendance" },
  { name: "Leave Approvals", icon: "▤", permission: "manage_leave_requests" },
  { name: "Task Management", icon: "✓", permission: "manage_tasks" },
  { name: "Profile", icon: "♙" },
  { name: "Employee Management", icon: "♧", permission: "edit_employees" },
  { name: "Reports", icon: "▥", permission: "view_reports" }
],

  viewer: [
    { name: "Dashboard", icon: "▦" },
    { name: "Profile", icon: "♙" },
    { name: "My Attendance", icon: "◷", permission: "view_attendance" },
    { name: "My Leaves", icon: "▤", permission: "view_leave_requests" },
    { name: "My Tasks", icon: "✓", permission: "view_tasks" },
    { name: "Company Employees", icon: "♧", permission: "view_employees" }
  ],

  worker: [
    { name: "Dashboard", icon: "▦" },
    { name: "Profile", icon: "♙" },
    { name: "My Tasks", icon: "✓", permission: "view_tasks" },
    { name: "Leave Request", icon: "▤", permission: "view_leave_requests" }
  ]
};

// =====================================
// CUSTOM ROLE MENU ITEMS
// =====================================

const customMenuItems = [
  { name: "My Projects", icon: "▣", permission: "view_projects" },
  { name: "Attendance", icon: "◷", permission: "view_attendance" },
  { name: "Leave Request", icon: "▤", permission: "view_leave_requests" },
  { name: "My Tasks", icon: "✓", permission: "view_tasks" },
  { name: "Reports", icon: "▥", permission: "view_reports" },
  { name: "Company Employees", icon: "♧", permission: "view_employees" },
  { name: "Departments", icon: "▤", permission: "view_departments" },
  { name: "Roles & Permissions", icon: "⚙", permission: "manage_roles" }
];

// =====================================
// EMPLOYEE SIDEBAR
// =====================================

const EmployeeSidebar = ({
  activePage,
  onMenuClick,
  sidebarOpen,
  onClose,
  onLogout,
  companyLogo,
  companyName,
  permissions = [],
  role = "worker"
}) => {

  const [logoError, setLogoError] = useState(false);

  // =====================================
  // RESET LOGO ERROR
  // =====================================

  useEffect(() => {
    setLogoError(false);
  }, [companyLogo]);

  // =====================================
  // EMPLOYEE ROLE
  // =====================================

  const employeeRole = String(role || "worker")
    .toLowerCase()
    .trim();

  // =====================================
  // EMPLOYEE PERMISSIONS
  // =====================================

  const employeePermissions = Array.isArray(permissions)
    ? permissions
    : [];

  const hasPermission = (permission) => {
    return employeePermissions.includes(permission);
  };

  // =====================================
  // GET ROLE MENU
  // =====================================

  const roleMenu = roleMenus[employeeRole];

  // =====================================
  // FILTER ROLE MENU
  // =====================================

  const visibleMenuItems = roleMenu
    ? roleMenu.filter((item) => {
        if (!item.permission) {
          return true;
        }

        return hasPermission(item.permission);
      })
    : [
        { name: "Dashboard", icon: "▦" },
        { name: "Profile", icon: "♙" },
        ...customMenuItems.filter((item) =>
          hasPermission(item.permission)
        )
      ];

  // =====================================
  // WORKSPACE LABEL
  // =====================================

  const workspaceLabel =
    employeeRole === "viewer"
      ? "Read Only Workspace"
      : `${employeeRole.charAt(0).toUpperCase()}${employeeRole.slice(1)} Workspace`;

  // =====================================
  // SIDEBAR UI
  // =====================================

  return (
    <>
      {/* SIDEBAR OVERLAY */}

      {sidebarOpen && (
        <div
          className="employee-sidebar-overlay"
          onClick={onClose}
        />
      )}

      {/* SIDEBAR */}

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

            <p>{workspaceLabel}</p>

          </div>

        </div>

        {/* WORKSPACE LABEL */}

        <div className="employee-sidebar-label">
          WORKSPACE
        </div>

        {/* MENU ITEMS */}

        <nav className="employee-sidebar-menu">

          {visibleMenuItems.length > 0 ? (

            visibleMenuItems.map((item) => (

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

            ))

          ) : (

            <div className="employee-sidebar-empty">
              No menu permissions assigned.
            </div>

          )}

        </nav>

        {/* SIDEBAR BOTTOM */}

        <div className="employee-sidebar-bottom">

          {/* HELP SECTION */}

          <div className="employee-sidebar-help">

            <div className="employee-help-icon">
              ?
            </div>

            <div>
              <h4>Need help?</h4>
              <p>Contact your administrator</p>
            </div>

          </div>

          {/* LOGOUT */}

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
