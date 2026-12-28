import { createContext, useContext, useState } from "react";
import API from "../api/axios";

const KEY = "tenantos_session";
const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() =>
    JSON.parse(localStorage.getItem(KEY) || sessionStorage.getItem(KEY) || "null"));

  const clear = () => { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); };

  const login = async (email, password, subdomain, remember) => {
    const { data } = await API.post(`/auth/${subdomain}/login`, { email, password });
    clear();
    (remember ? localStorage : sessionStorage).setItem(KEY, JSON.stringify(data));
    setUser(data);
  };
  const logout = () => { clear(); setUser(null); };
  const updateUser = (changes) => {
    const next = { ...user, ...changes };
    (localStorage.getItem(KEY) ? localStorage : sessionStorage).setItem(KEY, JSON.stringify(next));
    setUser(next);
  };

  return <AuthContext.Provider value={{ user, login, logout, updateUser }}>{children}</AuthContext.Provider>;
}