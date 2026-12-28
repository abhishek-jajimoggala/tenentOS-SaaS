import { loadTenant } from "./tenantResolver.js";
// for /auth/:sub/... routes
export async function tenantFromUrl(req, res, next) {
  if (await loadTenant(req, req.params.sub)) return next();
  res.status(404).json({ message: "Company not found or suspended" });
}