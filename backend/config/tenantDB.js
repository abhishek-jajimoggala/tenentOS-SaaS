import mongoose from "mongoose";
// one separate database for each company
export const tenantDB = (subdomain) => mongoose.connection.useDb(`tenant_${subdomain}`, { useCache: true });
