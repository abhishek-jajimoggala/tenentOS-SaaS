import { tenantDB } from "./tenantDB.js";
import { tenantModels } from "./tenantModels.js";

export function getTenantModels(subdomain) {
  const db = tenantDB(subdomain);
  return Object.fromEntries(Object.entries(tenantModels).map(
    ([name, schema]) => [name, db.models[name] || db.model(name, schema)]));
}