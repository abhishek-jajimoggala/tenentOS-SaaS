const express = require("express");

const adminRoutes = require("./routes/adminRoutes");
const tenantMiddleware = require("./middleware/tenantMiddleware");
const tenantRoutes = require("./routes/tenantRoutes");

const app = express();

app.use(express.json());

// Tenant creation route
app.use("/api/tenants", tenantRoutes);

// Validate company before Admin routes
app.use(tenantMiddleware);

// Admin routes
app.use("/api/admin", adminRoutes);

// Home route
app.get("/", (req, res) => {
    res.send("Welcome to TenantOS Backend!");
});

module.exports = app;