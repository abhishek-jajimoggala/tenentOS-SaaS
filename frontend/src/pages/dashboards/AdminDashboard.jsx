import { StatCard, Panel, Progress, LineChart, Donut } from "./ui";

const money = (n) => "₹" + n.toLocaleString("en-IN");

export default function AdminDashboard({ company }) {
  return (
    <>
      <div className="grid grid--stats">
        <StatCard label="Total Employees" value="248" hint="+12% this month" variant="primary" />
        <StatCard label="Total Projects" value="18" hint="+4% this month" variant="green" />
        <StatCard label="Departments" value="6" hint="No change" variant="purple" />
        <StatCard label="Company Revenue" value={money(482000)} hint="+15% this month" variant="orange" />
      </div>

      <div className="grid grid--2">
        <Panel title="Company Growth" action="This Month">
          <LineChart series={[{ values: [20, 35, 30, 55, 60, 75, 90], color: "var(--primary)" }]} />
        </Panel>
        <Panel title="Employees Overview" action="View All">
          <Donut
            center="248" caption="Total"
            segments={[
              { label: "Active", value: 220, color: "#16a34a" },
              { label: "On Leave", value: 18, color: "#ea580c" },
              { label: "Inactive", value: 10, color: "#94a3b8" },
            ]}
          />
        </Panel>
      </div>

      <div className="grid grid--2">
        <Panel title="Recent Activities" action="View All">
          <ul className="list">
            <li><span>New employee John Doe added</span><small>2 min ago</small></li>
            <li><span>Project "TenantOS v2.0" updated</span><small>1 hr ago</small></li>
            <li><span>Leave request from Sneha Reddy</span><small>3 hrs ago</small></li>
            <li><span>Payment received: ₹50,000</span><small>Yesterday</small></li>
          </ul>
        </Panel>
        <Panel title="Top Departments" action="View Details">
          <Progress label="Engineering" value={35} />
          <Progress label="Product" value={30} />
          <Progress label="Design" value={20} />
          <Progress label="Marketing" value={15} />
        </Panel>
      </div>
    </>
  );
}