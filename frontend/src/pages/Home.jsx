
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { getCompany } from "../utils/mockDb";
import {
  Layers3,
  Globe,
  Building2,
  ShieldCheck,
  Users,
  ChartNoAxesCombined,
  LockKeyhole,
  ArrowRight,
  Crown,
  CheckCircle2,
} from "lucide-react";

import "../styles/Home.css";

function Home() {
  const navigate = useNavigate();

  const [subdomain, setSubdomain] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

 const handleContinue = () => {
  const value = subdomain.trim().toLowerCase();
  setError("");

  if (!value) {
    setError("Please enter your company subdomain.");
    return;
  }
  if (!/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(value)) {
    setError("Please enter a valid company subdomain.");
    return;
  }
  if (!getCompany(value)) {
    setError("Company not found. Try: nexora, cloudsphere or medicore.");
    return;
  }

  navigate(`/${value}/login`);
};

  const handleAdminLogin = () => {
    navigate("/super-admin");
  };

  return (
    <div className="tenant-page">

      {/* BACKGROUND DECORATION */}

      <div className="background-glow glow-one"></div>
      <div className="background-glow glow-two"></div>

      {/* HEADER */}

      <header className="top-header">

        <div className="brand">
          <div className="brand-icon">
            <Layers3 size={27} />
          </div>

          <span>
            Tenant<span className="brand-green">OS</span>
          </span>
        </div>

        <div className="platform-badge">
          <span className="status-dot"></span>
          Multi-Tenant Platform
        </div>

      </header>

      {/* MAIN CONTENT */}

      <main className="main-content">

        <div className="security-symbol">
          <ShieldCheck size={42} strokeWidth={1.7} />
          <LockKeyhole className="lock-symbol" size={17} />
        </div>

        <h1>
          Welcome to <span>TenantOS</span>
        </h1>

        <p className="main-subtitle">
          One platform. Multiple companies. Smarter workforce management.
        </p>

        {/* COMPANY IDENTIFICATION CARD */}

        <section className="workspace-card">

          <div className="card-top-icon">
            <Building2 size={25} />
          </div>

          <div className="card-line"></div>

          <h2>Enter Your Company</h2>

          <p className="card-description">
            Type your company subdomain to continue
          </p>

          <label htmlFor="company-domain">
            Company URL
          </label>

          <div className="domain-input">

            <Globe size={20} className="globe-icon" />

            <input
              id="company-domain"
              type="text"
              placeholder="Enter company name (e.g. abc)"
              value={subdomain}
              onChange={(e) => {
                setSubdomain(e.target.value);
                setError("");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleContinue();
              }}
            />

            <span className="domain-suffix">
              .tenantos.com
            </span>

          </div>

          {error && (
            <p className="error-message" role="alert">
              {error}
            </p>
          )}

          <button
            className="continue-button"
            onClick={handleContinue}
            disabled={loading}
          >
            {loading ? "Checking..." : "Continue"}
            {!loading && <ArrowRight size={19} />}
          </button>

          <div className="or-divider">
            <span></span>
            <small>OR</small>
            <span></span>
          </div>

          <div className="secure-access">
            <CheckCircle2 size={17} />
            <span>Secure & Isolated Access</span>
          </div>

        </section>

      </main>

      {/* BOTTOM FEATURES */}

      <section className="features-section">

        <div className="feature-item">
          <ShieldCheck size={29} />
          <span>
            Enterprise-Grade<br />Security
          </span>
        </div>

        <div className="feature-divider"></div>

        <div className="feature-item">
          <Users size={29} />
          <span>Tenant Isolation</span>
        </div>

        <div className="feature-divider"></div>

        <div className="feature-item">
          <ChartNoAxesCombined size={29} />
          <span>Business Growth</span>
        </div>

      </section>

      {/* PLATFORM ADMINISTRATOR */}

      <section className="admin-section">

        <div
          className="admin-content"
          onClick={handleAdminLogin}
          role="button"
          tabIndex={0}
        >
          <Crown size={25} />

          <p>
            Platform Administration Login
            <ArrowRight className="admin-arrow" size={19} />
          </p>
        </div>

      </section>

      {/* FOOTER */}

      <footer className="footer">
        <span>© 2026 TenantOS. All rights reserved.</span>
      </footer>

    </div>
  );
}

export default Home;

