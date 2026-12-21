import { Link, useNavigate } from "react-router-dom";
import { getCompanies, getCompanyUsers } from "../utils/mockDb";
import { logoutAdmin } from "../utils/adminAuth";
import "../styles/SuperAdmin.css";

export default function SuperAdminDashboard() {
  const navigate = useNavigate();
  const companies = getCompanies();
  const totalUsers = companies.reduce((sum, c) => sum + getCompanyUsers(c.subdomain).length, 0);

  const handleLogout = () => {
    logoutAdmin();
    navigate("/", { replace: true });
  };

  return (
    <div className="sa-page">
      <header className="sa-header">
        <h1>Companies</h1>
        <button className="sa-button" onClick={handleLogout}>Log out</button>
      </header>
      <p>{companies.length} companies, {totalUsers} registered users</p>

      <ul className="sa-list">
        {companies.map((c) => (
          <li key={c.subdomain}>
            <Link className="sa-row" to={`/super-admin/companies/${c.subdomain}`}>
              <strong>{c.name}</strong>
              <span>{c.subdomain}.tenantos.com</span>
              <span>{getCompanyUsers(c.subdomain).length} users</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}