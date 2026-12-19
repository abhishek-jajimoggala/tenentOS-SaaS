import { Outlet, useParams, Link } from "react-router-dom";
import { getCompany } from "../utils/mockDb";
import "../styles/company.css";

export default function CompanyLayout() {
  const { subdomain } = useParams();
  const company = getCompany(subdomain);

  if (!company) {
    return (
      <div className="company-theme">
        <div className="card">
          <h1>Company not found</h1>
          <Link to="/">Go back</Link>
        </div>
      </div>
    );
  }

  const { theme } = company;

  // These become CSS variables used by company.css
  const cssVars = {
    "--primary": theme.primary,
    "--primary-dark": theme.primaryDark,
    "--bg": theme.background,
    "--card": theme.card,
    "--text": theme.text,
    "--muted": theme.muted,
  };

  return (
    <div className="company-theme" style={cssVars}>
      <div className="company-brand">
        <div className="company-logo">{company.logo}</div>
        <div>
          <strong>{company.name}</strong>
          <small>{company.tagline}</small>
        </div>
      </div>

      <Outlet context={{ company }} />
    </div>
  );
}