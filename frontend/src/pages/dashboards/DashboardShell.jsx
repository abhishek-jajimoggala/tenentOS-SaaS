import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Records, People, Reports, Profile } from "./Sections";
import "./sections.css";

const NAV = {
  admin: ["Dashboard", "Employees", "Departments", "Projects", "Attendance", "Leave Management", "Users & Roles", "Reports", "Settings"],
  manager: ["Dashboard", "My Team", "Projects", "Tasks", "Attendance", "Leave Requests", "Reports", "Settings"],
  employee: ["Dashboard", "My Projects", "Attendance", "Leave Request", "My Tasks", "Profile", "Reports", "Settings"],
};
const TYPES = { Departments: "departments", Projects: "projects", "My Projects": "projects", Tasks: "tasks", "My Tasks": "tasks",
  Attendance: "attendance", "Leave Management": "leave", "Leave Requests": "leave", "Leave Request": "leave" };
const ROLE_LABEL = { admin: "Company Admin", manager: "Manager", employee: "Employee" };

export default function DashboardShell({ user, company, children }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [page, setPage] = useState("Dashboard");
  const t = company.theme;
  const themeVars = { "--primary": t.primary, "--primary-dark": t.primaryDark, "--bg": t.background,
    "--card": t.card, "--text": t.text, "--muted": t.muted };
  const initials = user.name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();

  let content = children;
  if (TYPES[page]) content = <Records key={page} type={TYPES[page]} title={page} />;
  else if (["Employees", "My Team", "Users & Roles"].includes(page)) content = <People key={page} title={page} />;
  else if (page === "Reports") content = <Reports />;
  else if (page === "Profile" || page === "Settings") content = <Profile />;

  return (
    <div className="shell" style={themeVars}>
      <aside className="sidebar">
        <div className="brand"><span className="brand__logo">{company.logo}</span><span>{company.name}</span></div>
        <nav className="nav">
          {(NAV[user.role] ?? NAV.employee).map((item) => (
            <button key={item} className={item === page ? "active" : ""} onClick={() => setPage(item)}>{item}</button>
          ))}
        </nav>
        <button className="logout" onClick={() => { logout(); navigate(`/${user.subdomain}/login`); }}>Logout</button>
      </aside>
      <main className="main">
        <header className="topbar">
          <div>
            <h1>Welcome back, {user.name.split(" ")[0]}! 👋</h1>
            <p>Here's your overview for {company.name}.</p>
          </div>
          <button className="profile profile--button" onClick={() => setPage("Profile")}>
            {user.photo ? <img className="avatar" src={user.photo} alt="" /> : <span className="avatar">{initials}</span>}
            <span><strong>{user.name}</strong><small>{ROLE_LABEL[user.role]}</small></span>
          </button>
        </header>
        {content}
      </main>
    </div>
  );
}