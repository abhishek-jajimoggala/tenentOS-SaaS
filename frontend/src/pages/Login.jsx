import { useState } from "react";
import { useNavigate, useParams, useOutletContext, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { subdomain } = useParams();
  const { company } = useOutletContext();
  const { login } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    try {
      login(formData.email, formData.password, subdomain);
      navigate(`/${subdomain}/dashboard`, { replace: true });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="login-card">
      <h1>Login to {company.name}</h1>

      <form onSubmit={handleSubmit}>
        <input type="email" name="email" placeholder="Email"
          value={formData.email} onChange={handleChange} required />
        <input type="password" name="password" placeholder="Password"
          value={formData.password} onChange={handleChange} required />
        {error && <p className="error-message">{error}</p>}
        <button type="submit">Login</button>
      </form>

      <p>New employee? <Link to={`/${subdomain}/register`}>Register</Link></p>
      <p><Link to="/">Change company</Link></p>
    </div>
  );
}
