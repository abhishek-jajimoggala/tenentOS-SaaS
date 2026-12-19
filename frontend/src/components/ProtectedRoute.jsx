import { Navigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { user } = useAuth();
  const { subdomain } = useParams();

  if (!user || user.subdomain !== subdomain) {
    return <Navigate to={`/${subdomain}/login`} replace />;
  }
  return children;
}