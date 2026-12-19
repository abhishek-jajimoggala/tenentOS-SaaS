import { useState } from "react";
import { useNavigate, useParams, useOutletContext, Link } from "react-router-dom";
import { registerUser } from "../utils/mockDb";

export default function Register() {
  const { subdomain } = useParams();
  const { company } = useOutletContext();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    try {
      registerUser({ ...formData, subdomain });
      alert("Registration successful. Please login.");
      navigate(`/${subdomain}/login`);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="login-card">
      <h1>Employee Registration</h1>
      <p>Join {company.name}</p>

      <form onSubmit={handleSubmit}>
        <input
          name="name"
          placeholder="Full Name"
          value={formData.name}
          onChange={handleChange}
          required
        />
        <input
          type="email"
          name="email"
          placeholder="Email Address"
          value={formData.email}
          onChange={handleChange}
          required
        />
        <input
          type="password"
          name="password"
          placeholder="Create Password"
          value={formData.password}
          onChange={handleChange}
          required
          minLength={6}
        />
        {error && <p className="error-message">{error}</p>}
        <button type="submit">Register</button>
      </form>

      <p>
        Already have an account? <Link to={`/${subdomain}/login`}>Login</Link>
      </p>
    </div>
  );
}