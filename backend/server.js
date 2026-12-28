import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDB } from "./config/db.js";
import tenantRoutes from "./routes/tenantRoutes.js";
import employeeRoutes from "./routes/employeeRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import superAdminRoutes from "./routes/superAdminRoutes.js";

const app = express();
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json({ limit: "2mb" }));

app.use("/api/companies", tenantRoutes);
app.use("/api", employeeRoutes);
app.use("/api/users", adminRoutes);
app.use("/api/records", taskRoutes);
app.use("/api/super", superAdminRoutes);
app.use((err, req, res, next) => res.status(500).json({ message: err.message }));

await connectDB();
app.listen(process.env.PORT, () => console.log(`API running on http://localhost:${process.env.PORT}`));