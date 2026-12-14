const express = require("express");
const tenantMiddleware = require("./middleware/tenantMiddleware");
const tenantRoutes = require("./routes/tenantRoutes");

const app = express();

app.use(express.json());

// Temporary development setup: Create tenants before validation
app.use("/api/tenants", tenantRoutes);

// Tenant validation for other requests
app.use(tenantMiddleware);

app.get("/", (req, res) => {
    res.send("Welcome to TenantOS Backend!");
});

module.exports = app;