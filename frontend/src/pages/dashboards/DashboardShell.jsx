import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const NAV = {
  admin: ["Dashboard", "Employees", "Departments", "Projects", "Attendance",
          "Leave Management", "Users & Roles", "Billing & Invoices", "Reports", "Settings"],
  manager: ["Dashboard", "My Team", "Projects", "Tasks", "Attendance",
            "Leave Requests", "Reports", "Settings"],
  employee: ["Dashboard", "My Projects", "Attendance", "Leave Request",
             "My Tasks", "Profile", "Reports", "Settings"],
};

const ROLE_LABEL = { admin: "Company Admin", manager: "Manager", employee: "Employee" };

export default function DashboardShell({ user, company, children }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const t = company.theme;

  const handleLogout = () => {
    logout();
    navigate(`/${user.subdomain}/login`);
  };

  // The company theme becomes CSS variables for everything inside
  const themeVars = {
    "--primary": t.primary,
    "--primary-dark": t.primaryDark,
    "--bg": t.background,
    "--card": t.card,
    "--text": t.text,
    "--muted": t.muted,
  };

  const firstName = user.name.split(" ")[0];
  const initials = user.name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();

  return (
    <div className="shell" style={themeVars}>
      <aside className="sidebar">
        <div className="brand">
          <span className="brand__logo">{company.logo}</span>
          <span>{company.name}</span>
        </div>

        <nav className="nav">
          {(NAV[user.role] ?? NAV.employee).map((item, i) => (
            <button key={item} className={i === 0 ? "active" : ""}>{item}</button>
          ))}
        </nav>

        <button className="logout" onClick={handleLogout}>Logout</button>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <h1>Welcome back, {firstName}! 👋</h1>
            <p>Here's your overview for {company.name}.</p>
          </div>
          <div className="profile">
            <span className="avatar">{initials}</span>
            <div>
              <strong>{user.name}</strong>
              <small>{ROLE_LABEL[user.role] ?? "Employee"}</small>
            </div>
          </div>
        </header>

        {children}
      </main>
    </div>
  );
}