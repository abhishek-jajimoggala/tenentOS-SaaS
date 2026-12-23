
import React from "react";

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
}) => {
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
        {/* BRAND */}
        <div className="employee-sidebar-brand">
          <div className="employee-brand-logo">T</div>

          <div>
            <h2>TenantOS</h2>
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



