import { useNavigate, useOutletContext } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const { company } = useOutletContext();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate(`/${user.subdomain}/login`);
  };

  return (
    <div className="dashboard-page">
      <h1>Welcome to {company.name} Dashboard</h1>
      <p>Hello, {user.name}. Your company workspace is ready.</p>
      <button onClick={handleLogout}>Logout</button>
    </div>
  );
}