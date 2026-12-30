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

function HomeSections() {
  const [active, setActive] = useState(0);
  const current = modules[active];

  return (
    <div className="hs">
      <section id="workspace" className="hs-block hs-split">
        <div>
          <h2>Your company gets its own workspace</h2>
          <p>TenantOS serves many companies on one platform. Each one signs in at its own address and manages its own people.</p>
        </div>
        <ul className="hs-addresses">
          {["nexora", "cloudsphere", "medicore"].map((name) => (
            <li key={name}><strong>{name}</strong>.tenantos.com</li>
          ))}
        </ul>
      </section>

      <section className="hs-block">
        <h2>Tools for managing your workforce</h2>
        <div className="hs-modules">
          <div className="hs-tabs">
            {modules.map((m, i) => (
              <button key={m.name} aria-pressed={i === active} onClick={() => setActive(i)}>
                {m.name}
              </button>
            ))}
          </div>
          <div className="hs-panel">
            <h3>{current.name}</h3>
            <p>{current.text}</p>
            <ul>{current.points.map((p) => <li key={p}>{p}</li>)}</ul>
          </div>
        </div>
      </section>

      <section className="hs-block">
        <h2>How your company gets started</h2>
        <ol className="hs-steps">
          {steps.map((s) => (
            <li key={s.title}><h3>{s.title}</h3><p>{s.text}</p></li>
          ))}
        </ol>
      </section>

      <section className="hs-block">
        <h2>What each person can do</h2>
        <dl className="hs-roles">
          {roles.map((r) => (
            <div key={r.name}><dt>{r.name}</dt><dd>{r.text}</dd></div>
          ))}
        </dl>
      </section>

      <section className="hs-block hs-faq">
        <h2>Common questions</h2>
        {faqs.map((f) => (
          <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>
        ))}
      </section>

      <section className="hs-block hs-cta">
        <h2>Ready to sign in?</h2>
        <button onClick={() => {
          window.scrollTo({ top: 0, behavior: "smooth" });
          document.getElementById("company-domain")?.focus({ preventScroll: true });
        }}>
          Enter your company
        </button>
      </section>
    </div>
  );
}

export default HomeSections;