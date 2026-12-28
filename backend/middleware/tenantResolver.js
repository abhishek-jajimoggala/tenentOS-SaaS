import Tenant from "../models/tenantModel.js";
import { getTenantModels } from "../config/getTenantModels.js";

export async function loadTenant(req, subdomain) {
  const company = await Tenant.findOne({ subdomain: String(subdomain), status: "Active" });
  if (!company) return false;
  req.company = company;
  req.db = getTenantModels(company.subdomain);
  return true;
}