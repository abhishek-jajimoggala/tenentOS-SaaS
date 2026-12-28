import { useState } from "react";
import { useNavigate, useOutletContext, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API, { errorText } from "../api/axios";
import "../styles/auth.css";

export default function Login({ register = false }) {
  const { company } = useOutletContext();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "employee" });
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");
  const base = `/${company.subdomain}`;
  const bind = (name) => ({ name, value: form[name], required: true,
    onChange: (e) => setForm({ ...form, [name]: e.target.value }) });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (register) {
        await API.post(`/auth/${company.subdomain}/register`, form);
        navigate(`${base}/login`);
      } else {
        await login(form.email, form.password, company.subdomain, remember);
        navigate(`${base}/dashboard`, { replace: true });
      }
    } catch (err) { setError(errorText(err)); }
  };

  return (
    <div className="auth">
      <aside className="auth__brand">
        <div className="auth__name"><span>{company.logo}</span>{company.name}</div>
        <div>
          <h2>{company.tagline}</h2>
          <p>{company.description}</p>
          <svg viewBox="0 0 320 170" aria-hidden="true">
            <path d="M160 85L50 35M160 85L275 30M160 85L60 140M160 85L260 135M50 35H275M60 140H260" />
            {[[160,85,28],[50,35,13],[275,30,17],[60,140,17],[260,135,12]].map(([x,y,r]) =>
              <circle key={x} cx={x} cy={y} r={r} />)}
          </svg>
        </div>
        <small>🔒 Your data is stored in a separate company database. Passwords are encrypted.</small>
      </aside>

      <main className="auth__main">
        <form onSubmit={submit}>
          <h1>{register ? "Create your account" : "Welcome back!"}</h1>
          <p>{register ? `Join ${company.name}.` : "Sign in to your company workspace."}</p>
          {register && <label>Full name<input {...bind("name")} /></label>}
          <label>Work email address<input type="email" autoComplete="email" {...bind("email")} /></label>
          <label>Password
            <span className="auth__pw">
              <input type={show ? "text" : "password"} minLength={register ? 6 : undefined} {...bind("password")} />
              <button type="button" onClick={() => setShow(!show)}>{show ? "Hide" : "Show"}</button>
            </span>
          </label>
          {register ? (
            <label>Role
              <select {...bind("role")}>
                <option value="employee">Employee</option>
                <option value="manager">Manager</option>
                <option value="admin">Company Admin</option>
              </select>
            </label>
          ) : (
            <label className="auth__check">
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> Remember me
            </label>
          )}
          {error && <p className="error-message" role="alert">{error}</p>}
          <button type="submit">{register ? "Register" : "Sign In"}</button>
          <p>{register
            ? <>Already have an account? <Link to={`${base}/login`}>Sign in</Link></>
            : <>New here? <Link to={`${base}/register`}>Register</Link></>} | <Link to="/">Change company</Link></p>
        </form>
        <footer>
          <details><summary>Privacy Policy</summary>We use your details only to run your company workspace.</details>
          <details><summary>Terms of Service</summary>Use this workspace only for authorised company work.</details>
        </footer>
      </main>
    </div>
  );
}