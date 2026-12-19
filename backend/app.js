
const express = require("express");

const adminRoutes = require("./routes/adminRoutes");
const tenantMiddleware = require("./middleware/tenantMiddleware");
const tenantRoutes = require("./routes/tenantRoutes");
const employeeRoutes = require("./routes/employeeRoutes");
const superAdminRoutes = require("./routes/superAdminRoutes");
const taskRoutes = require("./routes/taskRoutes");

const app = express();

app.use(express.json());

// Tenant creation route
app.use("/api/tenants", tenantRoutes);

// Super Admin routes - before tenant middleware
app.use("/api/super-admin", superAdminRoutes);

// Validate company before protected routes
app.use(tenantMiddleware);

// Admin routes
app.use("/api/admin", adminRoutes);

// Employee routes
app.use("/api/employees", employeeRoutes);

// Task routes
app.use("/api/tasks", taskRoutes);

// Home route
app.get("/", (req, res) => {
    res.send("Welcome to TenantOS Backend!");
});

module.exports = app;
