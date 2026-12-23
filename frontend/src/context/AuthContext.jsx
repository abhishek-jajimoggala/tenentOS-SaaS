import { createContext, useContext, useState } from "react";
import API from "../api/axios";

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("tenantos_session");
    return saved ? JSON.parse(saved) : null;
  });

  const login = async (employeeId, email, password, subdomain) => {
    const isAdmin = !employeeId.trim();
    const { data } = await API.post(
      isAdmin ? "/admin/login" : "/employees/login",
      isAdmin ? { email, password } : { employeeId, email, password }
    );

    const loggedInUser = isAdmin
      ? { ...data.admin, role: "admin", subdomain }
      : { ...data.employee, subdomain };

    localStorage.setItem("token", data.token);
    localStorage.setItem("tenantos_session", JSON.stringify(loggedInUser));
    setUser(loggedInUser);
    return loggedInUser;
  };

  

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("tenantos_session");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}