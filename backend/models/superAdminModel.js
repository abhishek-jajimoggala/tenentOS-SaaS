import mongoose from "mongoose";
// the unique "key" allows only ONE platform admin
export default mongoose.model("PlatformAdmin", new mongoose.Schema({
  key: { type: String, default: "only", unique: true }, name: String, email: String, password: String,
}));