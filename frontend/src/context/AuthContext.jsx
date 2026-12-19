import { createContext, useContext, useState } from "react";
import { loginUser } from "../utils/mockDb";

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("tenantos_session");
    return saved ? JSON.parse(saved) : null;
  });

  const login = (email, password, subdomain) => {
    const loggedInUser = loginUser({ email, password, subdomain });
    localStorage.setItem("tenantos_session", JSON.stringify(loggedInUser));
    setUser(loggedInUser);
    return loggedInUser;
  };

  const logout = () => {
    localStorage.removeItem("tenantos_session");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}