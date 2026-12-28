import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import SuperAdmin from "../models/superAdminModel.js";
import Tenant from "../models/tenantModel.js";
import { Settings } from "../models/settingsModel.js";
import { getTenantModels } from "../config/getTenantModels.js";

const str = (v) => String(v ?? "").trim();
const fail = (res, code, message) => res.status(code).json({ message });
const getSettings = async () => (await Settings.findOne()) || Settings.create({});

export const exists = async (req, res) => res.json({ exists: Boolean(await SuperAdmin.exists({})) });

export async function register(req, res) {
  if (await SuperAdmin.exists({})) return fail(res, 403, "Platform admin already exists");
  const { name, email, password } = req.body;
  if (!str(email) || String(password ?? "").length < 8) return fail(res, 400, "Password needs 8+ characters");
  await SuperAdmin.create({ name: str(name), email: str(email).toLowerCase(), password: await bcrypt.hash(String(password), 10) });
  res.json({ ok: true });
}

export async function login(req, res) {
  const admin = await SuperAdmin.findOne({ email: str(req.body.email).toLowerCase() });
  if (!admin || !(await bcrypt.compare(String(req.body.password ?? ""), admin.password)))
    return fail(res, 401, "Invalid email or password");
  res.json({ token: jwt.sign({ id: admin.id, role: "super" }, process.env.JWT_SECRET, { expiresIn: "7d" }) });
}

export async function dashboard(req, res) {
  const companies = await Tenant.find().lean();
  for (const c of companies) c.users = await getTenantModels(c.subdomain).User.countDocuments();
  res.json({ companies, settings: await getSettings() });
}

export async function addCompany(req, res) {
  const name = str(req.body.name), subdomain = str(req.body.subdomain).toLowerCase();
  if (!name || !/^[a-z0-9-]{2,30}$/.test(subdomain) || subdomain === "super-admin")
    return fail(res, 400, "Enter a name and a valid subdomain");
  if (await Tenant.exists({ subdomain })) return fail(res, 409, "Subdomain already taken");
  const theme = { primary: "#4338ca", primaryDark: "#312e81", background: "#eef2ff", card: "#ffffff", text: "#1e1b4b", muted: "#64748b" };
  await Tenant.create({ name, subdomain, tagline: str(req.body.tagline), description: str(req.body.tagline), logo: name[0].toUpperCase(), theme });
  res.json({ ok: true });
}

export async function updateCompany(req, res) {
  const { plan, status, paid } = req.body;
  await Tenant.findByIdAndUpdate(req.params.id,
    { ...(plan && { plan }), ...(status && { status }), ...(paid && { lastPaid: new Date() }) }, { runValidators: true });
  res.json({ ok: true });
}

export async function updateSettings(req, res) {
  const { platformName, supportEmail, allowRegistration } = req.body;
  await Settings.updateOne({}, { platformName, supportEmail, allowRegistration }, { upsert: true });
  res.json({ ok: true });
}