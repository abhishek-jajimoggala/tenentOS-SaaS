import { StatCard, Panel, LineChart, Donut } from "./ui";

const TEAM = [
  { name: "Rohan Kumar", role: "Frontend Developer", status: "Online" },
  { name: "Priya Sharma", role: "Backend Developer", status: "Online" },
  { name: "Amit Verma", role: "Full Stack Developer", status: "Away" },
  { name: "Sneha Patel", role: "UI/UX Designer", status: "Online" },
];

export default function ManagerDashboard() {
  return (
    <>
      <div className="grid grid--stats">
        <StatCard label="Team Members" value="8" hint="+1 this month" variant="primary" />
        <StatCard label="Active Projects" value="5" hint="+1 this month" variant="green" />
        <StatCard label="Completed Tasks" value="42" hint="+15%" variant="purple" />
        <StatCard label="Pending Tasks" value="15" hint="-6%" variant="orange" />
      </div>

      <div className="grid grid--3">
        <Panel title="Project Progress" action="View All">
          <Donut
            center="78%" caption="Overall"
            segments={[
              { label: "On Track", value: 78, color: "#16a34a" },
              { label: "At Risk", value: 14, color: "#ea580c" },
              { label: "Delayed", value: 8, color: "#7c3aed" },
            ]}
          />
        </Panel>

        <Panel title="Team Performance" action="This Month">
          <LineChart
            series={[
              { values: [30, 45, 60, 85], color: "var(--primary)" },
              { values: [40, 50, 62, 80], color: "#94a3b8", dashed: true },
            ]}
          />
        </Panel>

        <Panel title="Team Members" action="View All">
          <ul className="list">
            {TEAM.map((m) => (
              <li key={m.name}>
                <span>{m.name}<br /><small>{m.role}</small></span>
                <span className="badge">{m.status}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="grid grid--2">
        <Panel title="My Tasks" action="View All">
          <ul className="list">
            <li><span>Review API integration</span><span className="badge">Today</span></li>
            <li><span>Approve leave requests</span><span className="badge">Tomorrow</span></li>
            <li><span>Update project report</span><span className="badge">Dec 26</span></li>
          </ul>
        </Panel>
        <Panel title="Upcoming Events" action="View Calendar">
          <ul className="list">
            <li><span>Team Standup Meeting</span><small>Dec 25, 10:00 AM</small></li>
            <li><span>Project Review</span><small>Dec 26, 3:00 PM</small></li>
          </ul>
        </Panel>
      </div>
    </>
  );
}