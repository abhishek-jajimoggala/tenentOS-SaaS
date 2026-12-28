import { readToken } from "./employeeAuthMiddleware.js";
export function superAdminAuth(req, res, next) {
  if (readToken(req)?.role === "super") return next();
  res.status(401).json({ message: "Please sign in again" });
}