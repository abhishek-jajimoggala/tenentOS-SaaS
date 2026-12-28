import Tenant from "../models/tenantModel.js";
export const listCompanies = async (req, res) =>
  res.json(await Tenant.find().select("-_id -lastPaid -plan"));