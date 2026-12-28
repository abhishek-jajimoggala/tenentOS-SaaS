import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API, { errorText } from "../api/axios";
import { loadCompanies } from "../utils/mockDb";
import "./dashboards/dashboard.css";
import "./dashboards/sections.css";

const KEY = "tenantos_super";
const TABS = ["View All Companies", "Register Companies", "Manage Subscriptions", "Subscription Billing", "Platform Settings"];
const PRICE = { Basic: 999, Pro: 2499, Enterprise: 4999 };
const money = (n) => "₹" + n.toLocaleString("en-IN");
const colors = { "--primary": "#4338ca", "--primary-dark": "#1e1b4b", "--bg": "#eef2ff", "--card": "#fff", "--text": "#1e1b4b", "--muted": "#64748b" };

export default function SuperAdmin() {
  const [signedIn, setSignedIn] = useState(Boolean(sessionStorage.getItem(KEY)));
  const [exists, setExists] = useState(true);
  const [form, setForm] = useState({});
  const [data, setData] = useState(null);
  const [tab, setTab] = useState(TABS[0]);
  const [message, setMessage] = useState("");

  const signOut = () => { sessionStorage.removeItem(KEY); setSignedIn(false); setData(null); };
  const load = () => API.get("/super/data").then((r) => setData(r.data))
    .catch((e) => (e.response?.status === 401 ? signOut() : setMessage(errorText(e))));
  useEffect(() => {
    if (signedIn) load();
    else API.get("/super/exists").then((r) => setExists(r.data.exists)).catch((e) => setMessage(errorText(e)));
  }, [signedIn]);

  const bind = (name, type = "text") => ({ type, required: true, value: form[name] || "",
    onChange: (e) => setForm({ ...form, [name]: e.target.value }) });
  const run = async (request, done = "Saved.") => {
    try { await request; await load(); await loadCompanies(); setMessage(done); }
    catch (e) { setMessage(errorText(e)); }
  };

  const enter = async (e) => {
    e.preventDefault();
    try {
      if (!exists) await API.post("/super/register", form);
      const res = await API.post("/super/login", form);
      sessionStorage.setItem(KEY, JSON.stringify(res.data));
      setForm({}); setMessage(""); setSignedIn(true);
    } catch (err) { setMessage(errorText(err)); }
  };

  if (!signedIn) return (
    <div className="shell" style={colors}>
      <section className="page">
        <h2>{exists ? "Platform admin sign in" : "Create the platform admin account"}</h2>
        <form className="profile-form" onSubmit={enter}>
          {!exists && <input placeholder="Full name" {...bind("name")} />}
          <input placeholder="Email" {...bind("email", "email")} />
          <input placeholder="Password" {...bind("password", "password")} />
          <button>{exists ? "Sign In" : "Create account"}</button>
        </form>
        <p role="alert">{message}</p>
        <Link to="/">Back to home</Link>
      </section>
    </div>
  );

  const companies = data?.companies || [];
  const patch = (c, body) => run(API.patch(`/super/companies/${c._id}`, body));
  const s = data?.settings;

  return (
    <div className="shell" style={colors}>
      <aside className="sidebar">
        <div className="brand">{s?.platformName || "TenantOS"}</div>
        <nav className="nav">{TABS.map((t) => (
          <button key={t} className={t === tab ? "active" : ""} onClick={() => { setTab(t); setMessage(""); setForm({}); }}>{t}</button>
        ))}</nav>
        <button className="logout" onClick={signOut}>Logout</button>
      </aside>
      <main className="main">
        <section className="page">
          <h2>{tab}</h2>
          <p role="status">{message}</p>

          {tab === "View All Companies" && <table>
            <thead><tr><th>Company</th><th>Subdomain</th><th>Users</th><th>Status</th></tr></thead>
            <tbody>{companies.map((c) => <tr key={c._id}><td>{c.name}</td><td>{c.subdomain}</td><td>{c.users}</td><td>{c.status}</td></tr>)}</tbody>
          </table>}

          {tab === "Register Companies" && <form className="profile-form" onSubmit={(e) => { e.preventDefault(); run(API.post("/super/companies", form), "Company registered."); setForm({}); }}>
            <input placeholder="Company name" {...bind("name")} />
            <input placeholder="Subdomain, e.g. acme" {...bind("subdomain")} />
            <input placeholder="Tagline" {...bind("tagline")} />
            <button>Register company</button>
          </form>}

          {tab === "Manage Subscriptions" && <table>
            <thead><tr><th>Company</th><th>Plan</th><th>Status</th></tr></thead>
            <tbody>{companies.map((c) => <tr key={c._id}><td>{c.name}</td>
              <td><select value={c.plan} onChange={(e) => patch(c, { plan: e.target.value })}>{Object.keys(PRICE).map((p) => <option key={p}>{p}</option>)}</select></td>
              <td><select value={c.status} onChange={(e) => patch(c, { status: e.target.value })}><option>Active</option><option>Suspended</option></select></td>
            </tr>)}</tbody>
          </table>}

          {tab === "Subscription Billing" && <>
            <p>Monthly total for active companies: <b>{money(companies.filter((c) => c.status === "Active").reduce((a, c) => a + PRICE[c.plan], 0))}</b></p>
            <table>
              <thead><tr><th>Company</th><th>Plan</th><th>Monthly</th><th>Last paid</th><th></th></tr></thead>
              <tbody>{companies.map((c) => <tr key={c._id}><td>{c.name}</td><td>{c.plan}</td><td>{money(PRICE[c.plan])}</td>
                <td>{c.lastPaid ? new Date(c.lastPaid).toLocaleDateString("en-IN") : "Never"}</td>
                <td><button onClick={() => patch(c, { paid: true })}>Mark paid</button></td></tr>)}</tbody>
            </table>
          </>}

          {tab === "Platform Settings" && s && <form className="profile-form" onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.target);
            run(API.put("/super/settings", { platformName: f.get("platformName"), supportEmail: f.get("supportEmail"), allowRegistration: f.has("allow") }));
          }}>
            <label>Platform name<input name="platformName" defaultValue={s.platformName} /></label>
            <label>Support email<input name="supportEmail" type="email" defaultValue={s.supportEmail} /></label>
            <label><span><input name="allow" type="checkbox" defaultChecked={s.allowRegistration} /> Allow new user registration</span></label>
            <button>Save settings</button>
          </form>}
        </section>
      </main>
    </div>
  );
}