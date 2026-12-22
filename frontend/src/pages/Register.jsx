import { useState } from "react";
import { useNavigate, useOutletContext, useParams, Link } from "react-router-dom";
import API from "../api/axios";

export default function Register() {
  const { subdomain } = useParams();
  const { company } = useOutletContext();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "", mobile: "", password: "", confirmPassword: "",
  });
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState(1);
  const [error, setError] = useState("");

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const showError = (err) =>
    setError(err.response?.data?.message || err.message);

  const sendOtp = async () => {
    setError("");
    try {
      await API.post("/employees/generate-otp", { email: formData.email });
    } catch (err) {
      showError(err);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await API.post("/employees/register", formData);
      setStep(2);
      await sendOtp();
    } catch (err) {
      showError(err);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const { data } = await API.post("/employees/verify-otp", {
        email: formData.email,
        otp,
      });
      alert(`Registered! Your Employee ID is ${data.employee.employeeId}. Save it to log in.`);
      navigate(`/${subdomain}/login`);
    } catch (err) {
      showError(err);
    }
  };

  return (
    <div className="login-card">
      <h1>Registration</h1>
      <p>Join {company.name}</p>

      {step === 1 ? (
        <form onSubmit={handleRegister}>
          <input type="email" name="email" placeholder="Email Address"
            value={formData.email} onChange={handleChange} required />
          <input name="mobile" placeholder="10-digit Mobile Number" pattern="[0-9]{10}"
            value={formData.mobile} onChange={handleChange} required />
          <input type="password" name="password" placeholder="Create Password" minLength={8}
            value={formData.password} onChange={handleChange} required />
          <input type="password" name="confirmPassword" placeholder="Confirm Password"
            value={formData.confirmPassword} onChange={handleChange} required />
          {error && <p className="error-message">{error}</p>}
          <button type="submit">Register</button>
        </form>
      ) : (
        <form onSubmit={handleVerify}>
          <input placeholder="Enter 6-digit OTP" value={otp}
            onChange={(e) => setOtp(e.target.value)} required />
          {error && <p className="error-message">{error}</p>}
          <button type="submit">Verify OTP</button>
          <button type="button" onClick={sendOtp}>Resend OTP</button>
        </form>
      )}

      <p>Already have an account? <Link to={`/${subdomain}/login`}>Login</Link></p>
    </div>
  );
}