import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { Settings } from "../models/settingsModel.js";

const str = (v) => String(v ?? "").trim();
const fail = (res, code, message) => res.status(code).json({ message });
export const safe = (u) => ({ id: u.id, employeeId: u.employeeId, name: u.name, email: u.email, role: u.role, phone: u.phone, photo: u.photo });

export async function register(req, res) {
  const { User, Counter } = req.db;
  if ((await Settings.findOne())?.allowRegistration === false) return fail(res, 403, "Registration is closed");
  const name = str(req.body.name), email = str(req.body.email).toLowerCase();
  const password = String(req.body.password ?? ""), role = str(req.body.role);
  if (!name || !email || password.length < 6) return fail(res, 400, "Enter name, email and a 6+ character password");
  if (!["admin", "manager", "employee"].includes(role)) return fail(res, 400, "Invalid role");
  if (role === "admin" && (await User.exists({ role: "admin" }))) return fail(res, 403, "This company already has an admin");
  if (await User.exists({ email })) return fail(res, 409, "Email already registered");
  const count = await Counter.findByIdAndUpdate("employee", { $inc: { value: 1 } }, { new: true, upsert: true });
  await User.create({ employeeId: `EMP${String(count.value).padStart(3, "0")}`, name, email, role,
    password: await bcrypt.hash(password, 10) });
  res.status(201).json({ ok: true });
}

export async function login(req, res) {
  const user = await req.db.User.findOne({ email: str(req.body.email).toLowerCase() });
  if (!user || !(await bcrypt.compare(String(req.body.password ?? ""), user.password)))
    return fail(res, 401, "Invalid email or password");
  const sub = req.company.subdomain;
  const token = jwt.sign({ id: user.id, sub }, process.env.JWT_SECRET, { expiresIn: "7d" });
  res.json({ ...safe(user), subdomain: sub, token });
}

export async function updateProfile(req, res) {
  const { name, phone, photo } = req.body;
  Object.assign(req.user, { name: str(name), phone: str(phone), ...(photo && { photo }) });
  await req.user.save();
  res.json(safe(req.user));
}