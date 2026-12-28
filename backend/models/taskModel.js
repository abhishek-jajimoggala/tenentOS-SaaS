import mongoose from "mongoose";
// tasks, projects, departments, attendance and leave
export const taskSchema = new mongoose.Schema({
  type: String, title: String, detail: String, status: { type: String, default: "Open" },
  owner: String, ownerName: String,
}, { timestamps: true });