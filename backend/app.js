
const express = require("express");

const adminRoutes = require("./routes/adminRoutes");
const tenantMiddleware = require("./middleware/tenantMiddleware");
const tenantRoutes = require("./routes/tenantRoutes");
const invitationRoutes = require("./routes/invitationRoutes");
const employeeRoutes = require("./routes/employeeRoutes");

const app = express();

app.use(express.json());

// Tenant creation route
app.use("/api/tenants", tenantRoutes);

// Validate company before protected routes
app.use(tenantMiddleware);

// Admin routes
app.use("/api/admin", adminRoutes);

// Invitation routes
app.use("/api/invitations", invitationRoutes);
app.use("/api/employees", employeeRoutes);

// Home route
app.get("/", (req, res) => {
    res.send("Welcome to TenantOS Backend!");
});

module.exports = app;
