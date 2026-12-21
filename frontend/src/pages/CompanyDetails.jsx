import { Link, useParams } from "react-router-dom";
import { getCompany, getCompanyUsers } from "../utils/mockDb";
import "../styles/SuperAdmin.css";

export default function CompanyDetails() {
  const { companyId } = useParams();
  const company = getCompany(companyId);

  if (!company) {
    return (
      <div className="sa-page">
        <p>Company not found.</p>
        <Link to="/super-admin/dashboard">Back to companies</Link>
      </div>
    );
  }

  const users = getCompanyUsers(company.subdomain);
  const count = (role) => users.filter((u) => u.role === role).length;

  const details = {
    "Company URL": `${company.subdomain}.tenantos.com`,
    Tagline: company.tagline,
    "Theme color": company.theme.primary,
    "Total users": users.length,
    Admins: count("admin"),
    Managers: count("manager"),
    Employees: count("employee"),
  };

  return (
    <div className="sa-page">
      <Link to="/super-admin/dashboard">Back to companies</Link>
      <h1>{company.name}</h1>
      <dl className="sa-card sa-details">
        {Object.entries(details).map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <h2>Users</h2>
      {users.length === 0 ? (
        <p>No one has registered for this company yet.</p>
      ) : (
        <ul className="sa-list">
          {users.map((u) => (
            <li className="sa-card" key={u.id}>
              <strong>{u.name}</strong>
              <div>{u.email}, {u.role}</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}