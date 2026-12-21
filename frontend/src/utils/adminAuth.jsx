// Demo login only. A real app must check this on a server.
const ADMIN = { email: "admin@tenantos.com", password: "Admin@123" };
const KEY = "tenantos-admin";

export function loginAdmin(email, password) {
  const ok = email.trim().toLowerCase() === ADMIN.email && password === ADMIN.password;
  if (ok) sessionStorage.setItem(KEY, "yes");
  return ok;
}

export const isAdmin = () => sessionStorage.getItem(KEY) === "yes";

export const logoutAdmin = () => sessionStorage.removeItem(KEY);