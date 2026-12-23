import { useOutletContext } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import DashboardShell from "./dashboards/DashboardShell";
import AdminDashboard from "./dashboards/AdminDashboard";
import ManagerDashboard from "./dashboards/ManagerDashboard";
import EmployeeDashboard from "./dashboards/EmployeeDashboard";
import "./dashboards/dashboard.css";

const PAGES = {
  admin: AdminDashboard,
  manager: ManagerDashboard,
  employee: EmployeeDashboard,
};

export default function Dashboard() {
  const { user } = useAuth();
  const { company } = useOutletContext();

  const role = user.role === "Worker" ? "employee" : user.role.toLowerCase();
  const viewUser = { ...user, role, name: user.fullName || user.email };
  const Page = PAGES[role] ?? EmployeeDashboard;

  return (
    <DashboardShell user={viewUser} company={company}>
      <Page user={viewUser} company={company} />
    </DashboardShell>
  );
}