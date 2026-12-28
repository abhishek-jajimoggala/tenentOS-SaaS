import mongoose from "mongoose";
export const employeeSchema = new mongoose.Schema({
  employeeId: String, name: String, email: { type: String, unique: true }, password: String,
  role: { type: String, enum: ["admin", "manager", "employee"] }, phone: String, photo: String,
}, { timestamps: true });