import mongoose from "mongoose";
export const Settings = mongoose.model("Settings", new mongoose.Schema({
  platformName: { type: String, default: "TenantOS" }, supportEmail: { type: String, default: "" },
  allowRegistration: { type: Boolean, default: true },
}));