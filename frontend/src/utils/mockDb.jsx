// Companies that exist. Add more here.
const COMPANIES = [
  {
    name: "ABC Technologies",
    subdomain: "abc",
    tagline: "Innovating the future",
    logo: "A",
    theme: {
      primary: "#2563eb",
      primaryDark: "#1d4ed8",
      background: "#eff6ff",
      card: "#ffffff",
      text: "#0f172a",
      muted: "#64748b",
    },
  },
  {
    name: "XYZ Solutions",
    subdomain: "xyz",
    tagline: "Solutions that grow with you",
    logo: "X",
    theme: {
      primary: "#16a34a",
      primaryDark: "#15803d",
      background: "#f0fdf4",
      card: "#ffffff",
      text: "#052e16",
      muted: "#4b7a5c",
    },
  },
  {
    name: "Demo Company",
    subdomain: "demo",
    tagline: "Dark mode, bold ideas",
    logo: "D",
    theme: {
      primary: "#a855f7",
      primaryDark: "#9333ea",
      background: "#0f0a1e",
      card: "#1c1433",
      text: "#f5f3ff",
      muted: "#a78bfa",
    },
  },
];

const USERS_KEY = "tenantos_users";

const readUsers = () => JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
const writeUsers = (users) =>
  localStorage.setItem(USERS_KEY, JSON.stringify(users));

export const getCompany = (subdomain) =>
  COMPANIES.find((c) => c.subdomain === subdomain);

export const registerUser = ({ name, email, password, subdomain, role = "employee" }) => {
  if (!getCompany(subdomain)) throw new Error("Company not found");

  const users = readUsers();
  const exists = users.some(
    (u) => u.email === email.toLowerCase() && u.subdomain === subdomain
  );
  if (exists) throw new Error("Email already registered for this company");

  users.push({
    id: Date.now(),
    name,
    email: email.toLowerCase(),
    password,
    subdomain,
    role,                       // NEW
  });
  writeUsers(users);
};

export const loginUser = ({ email, password, subdomain }) => {
  if (!getCompany(subdomain)) throw new Error("Company not found");

  const user = readUsers().find(
    (u) =>
      u.email === email.toLowerCase() &&
      u.password === password &&
      u.subdomain === subdomain
  );
  if (!user) throw new Error("Invalid email or password");

  const { password: _pw, ...safeUser } = user; // don't keep the password in the session
  return safeUser;
};
export const getCompanies = () => COMPANIES;

export const getCompanyUsers = (subdomain) =>
  readUsers()
    .filter((u) => u.subdomain === subdomain)
    .map(({ password, ...safeUser }) => safeUser);