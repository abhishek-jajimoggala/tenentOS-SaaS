import mongoose from "mongoose";
export default mongoose.model("Company", new mongoose.Schema({
  name: String, subdomain: { type: String, unique: true }, tagline: String, description: String,
  logo: String, theme: Object, plan: { type: String, enum: ["Basic", "Pro", "Enterprise"], default: "Basic" },
  status: { type: String, enum: ["Active", "Suspended"], default: "Active" }, lastPaid: Date,
}, { timestamps: true }));