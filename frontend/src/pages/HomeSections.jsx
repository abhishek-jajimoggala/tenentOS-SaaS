import { useState } from "react";
import "../styles/HomeSections.css";

// Edit these to match what TenantOS actually does.
const modules = [
  { name: "Employees", text: "Keep each employee's profile, department and role in one directory.", points: ["Employee profiles", "Departments and teams", "Role assignment"] },
  { name: "Attendance", text: "Record working hours and see who is in today.", points: ["Daily check-in", "Attendance history", "Manager view"] },
  { name: "Leave", text: "Employees request leave and managers approve it in the same place.", points: ["Leave requests", "Approvals", "Balances"] },
];

const steps = [
  { title: "Get your company address", text: "Your company is set up at yourname.tenantos.com." },
  { title: "Set up your workspace", text: "The company admin adds departments and roles." },
  { title: "Invite your team", text: "Employees sign in through your company address." },
];

const roles = [
  { name: "Company admin", text: "Manages company settings, users and permissions." },
  { name: "Manager", text: "Follows team activity and handles approvals." },
  { name: "Employee", text: "Views their own profile, attendance and requests." },
];

const faqs = [
  { q: "What is my company subdomain?", a: "It is the first part of your TenantOS address. In abc.tenantos.com, it is abc." },
  { q: "Can another company see our data?", a: "Each company works in its own separate workspace." },
  { q: "I can't find my company. What should I do?", a: "Check the spelling, then ask your company admin for the correct address." },
];

function goToSignIn() {
  window.scrollTo({ top: 0, behavior: "smooth" });
  document.getElementById("company-domain")?.focus({ preventScroll: true });
}

function HomeSectionsAlt() {
  const [company, setCompany] = useState("");
  const [role, setRole] = useState(0);
  const slug = company.toLowerCase().replace(/[^a-z0-9-]/g, "") || "yourname";

  return (
    <div className="ha">
      <section id="workspace" className="ha-hero">
        <h2>Your company gets its own workspace</h2>
        <p>TenantOS serves many companies on one platform. Each one signs in at its own address and manages its own people.</p>
        <label htmlFor="ha-preview">Type a company name to preview an address</label>
        <input id="ha-preview" value={company} placeholder="nexora" maxLength={30}
          onChange={(e) => setCompany(e.target.value)} />
        <output className="ha-url" htmlFor="ha-preview"><strong>{slug}</strong>.tenantos.com</output>
      </section>

      <section className="ha-block">
        <h2>Tools for managing your workforce</h2>
        {modules.map((m) => (
          <article key={m.name} className="ha-row">
            <h3>{m.name}</h3>
            <p>{m.text}</p>
            <ul>{m.points.map((p) => <li key={p}>{p}</li>)}</ul>
          </article>
        ))}
      </section>

      <section className="ha-block">
        <h2>How your company gets started</h2>
        <ol className="ha-timeline">
          {steps.map((s) => (
            <li key={s.title}><h3>{s.title}</h3><p>{s.text}</p></li>
          ))}
        </ol>
      </section>

      <section className="ha-block">
        <h2>What each person can do</h2>
        <div className="ha-switch">
          {roles.map((r, i) => (
            <button type="button" key={r.name} aria-pressed={i === role} onClick={() => setRole(i)}>
              {r.name}
            </button>
          ))}
        </div>
        <p className="ha-role" aria-live="polite">{roles[role].text}</p>
      </section>

      <section className="ha-block">
        <h2>Common questions</h2>
        {faqs.map((f) => (
          <details key={f.q} name="ha-faq"><summary>{f.q}</summary><p>{f.a}</p></details>
        ))}
      </section>

      <section className="ha-cta">
        <h2>Ready to sign in?</h2>
        <button type="button" onClick={goToSignIn}>Enter your company</button>
      </section>
    </div>
  );
}

export default HomeSections;