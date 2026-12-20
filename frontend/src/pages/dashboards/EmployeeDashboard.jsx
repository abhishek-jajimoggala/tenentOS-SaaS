import { StatCard, Panel, Progress } from "./ui";

const TASKS = [
  { title: "Fix dashboard responsive issue", level: "High", due: "Today" },
  { title: "Update project documentation", level: "Medium", due: "Today" },
  { title: "Attend team meeting", level: "Low", due: "Today" },
  { title: "Implement API integration", level: "High", due: "Tomorrow" },
];

export default function EmployeeDashboard() {
  return (
    <>
      <div className="grid grid--stats">
        <StatCard label="My Projects" value="3" hint="+1 this month" variant="primary" />
        <StatCard label="My Tasks" value="5" hint="+2 today" variant="green" />
        <StatCard label="Attendance" value="Present" hint="Today" variant="purple" />
        <StatCard label="Leave Balance" value="14 Days" hint="Available" variant="orange" />
      </div>

      <div className="grid grid--3">
        <Panel title="Attendance Overview" action="View Details">
          <div className="big-number">
            <strong>22 / 23</strong>
            <span>days present this month</span>
          </div>
          <Progress label="Attendance" value={96} />
        </Panel>

        <Panel title="My Assigned Projects" action="View All">
          <Progress label="TenantOS v2.0" value={75} />
          <Progress label="Job Portal Redesign" value={45} />
          <Progress label="Marketing Dashboard" value={90} />
        </Panel>

        <Panel title="My Tasks" action="View All">
          <ul className="list">
            {TASKS.map((t) => (
              <li key={t.title}>
                <span>{t.title}<br /><small>{t.due}</small></span>
                <span className="badge">{t.level}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="grid grid--2">
        <Panel title="Upcoming Events" action="View Calendar">
          <ul className="list">
            <li><span>Team Standup Meeting</span><small>Dec 24, 11:00 AM</small></li>
            <li><span>Project Review</span><small>Dec 26, 3:00 PM</small></li>
          </ul>
        </Panel>
        <Panel title="Recent Activity" action="View All">
          <ul className="list">
            <li><span>You marked task "Fix login bug" as completed</span><small>2 hrs ago</small></li>
            <li><span>You applied for leave</span><small>Yesterday</small></li>
          </ul>
        </Panel>
      </div>
    </>
  );
}