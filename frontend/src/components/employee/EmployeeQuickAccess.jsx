
import React from "react";

const EmployeeQuickAccess = ({ handleMenuClick }) => {

  const quickItems = [
    { name: "My Projects", icon: "▣" },
    { name: "Attendance", icon: "◷" },
    { name: "Leave Request", icon: "▤" },
    { name: "My Tasks", icon: "✓" },
  ];

  return (
    <section className="employee-quick-access">

      <div className="employee-panel-heading">
        <div>
          <h2>Quick Access</h2>
          <p>Jump into your workspace</p>
        </div>
      </div>

      <div className="employee-quick-grid">

        {quickItems.map((item) => (
          <button
            type="button"
            key={item.name}
            className="employee-quick-card"
            onClick={() => handleMenuClick(item.name)}
          >
            <span>{item.icon}</span>
            <strong>{item.name}</strong>
            <small>Open section →</small>
          </button>
        ))}

      </div>

    </section>
  );
};

export default EmployeeQuickAccess;
