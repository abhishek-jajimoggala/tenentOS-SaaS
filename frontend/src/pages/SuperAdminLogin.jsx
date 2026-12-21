import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { isAdmin, loginAdmin } from "../utils/adminAuth";
import "../styles/SuperAdmin.css";

export default function SuperAdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  if (isAdmin()) return <Navigate to="/super-admin/dashboard" replace />;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (loginAdmin(email, password)) navigate("/super-admin/dashboard", { replace: true });
    else setError("Email or password is incorrect.");
  };

  return (
    <div className="sa-page sa-center">
      <form className="sa-card sa-login" onSubmit={handleSubmit}>
        <h1>Platform admin login</h1>
        <label>Email
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label>Password
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <p className="sa-error" role="alert">{error}</p>}
        <button className="sa-button" type="submit">Log in</button>
        <Link to="/">Back to home</Link>
      </form>
    </div>
  );
}