
import React from "react";
import {
  FolderKanban,
  Clock3,
  CalendarDays,
  ClipboardCheck,
  ArrowUpRight,
} from "lucide-react";

const EmployeeQuickAccess = ({ handleMenuClick }) => {
  const quickItems = [
    {
      name: "My Projects",
      description: "View your assigned projects",
      icon: FolderKanban,
      color: "purple",
    },
    {
      name: "Attendance",
      description: "Check your attendance",
      icon: Clock3,
      color: "blue",
    },
    {
      name: "Leave Request",
      description: "Manage your leave requests",
      icon: CalendarDays,
      color: "orange",
    },
    {
      name: "My Tasks",
      description: "Track your assigned tasks",
      icon: ClipboardCheck,
      color: "green",
    },
  ];

  return (
    <section className="employee-quick-access">
      <div className="employee-panel-heading">
        <div>
          <h2>Quick Access</h2>
          <p>Everything you need, just one click away.</p>
        </div>
      </div>

      <div className="employee-quick-grid">
        {quickItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              type="button"
              key={item.name}
              className={`employee-quick-card quick-${item.color}`}
              onClick={() => handleMenuClick(item.name)}
            >
              <div className="quick-card-top">
                <div className="quick-icon">
                  <Icon size={23} strokeWidth={2} />
                </div>

                <ArrowUpRight
                  className="quick-arrow"
                  size={19}
                />
              </div>

              <div className="quick-card-content">
                <strong>{item.name}</strong>
                <small>{item.description}</small>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default EmployeeQuickAccess;
