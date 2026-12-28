import jwt from "jsonwebtoken";
import { loadTenant } from "./tenantResolver.js";

export const readToken = (req) => {
  try { return jwt.verify(req.headers.authorization?.split(" ")[1], process.env.JWT_SECRET); }
  catch { return null; }
};

export async function employeeAuth(req, res, next) {
  const data = readToken(req);
  if (data?.sub && (await loadTenant(req, data.sub))) {
    req.user = await req.db.User.findById(data.id);
    if (req.user) return next();
  }
  res.status(401).json({ message: "Please sign in again" });
}