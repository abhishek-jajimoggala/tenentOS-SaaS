import { Navigate, Outlet } from "react-router-dom";
import { isAdmin } from "../utils/adminAuth";

export default function AdminRoute() {
  return isAdmin() ? <Outlet /> : <Navigate to="/super-admin" replace />;
}