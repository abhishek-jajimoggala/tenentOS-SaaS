// Usage: node scripts/createSuperAdmin.js "Your Name" you@mail.com yourpassword
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import SuperAdmin from "../models/superAdminModel.js";

const [name, email, password] = process.argv.slice(2);
if (!email || !password || password.length < 8) {
  console.log("Give a name, email and a password of 8+ characters");
  process.exit(1);
}
await mongoose.connect(process.env.MONGO_URL);
if (await SuperAdmin.exists({})) console.log("Platform admin already exists");
else {
  await SuperAdmin.create({ name, email: email.toLowerCase(), password: await bcrypt.hash(password, 10) });
  console.log("Platform admin created");
}
await mongoose.disconnect();