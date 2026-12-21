
const express = require("express");
const cors = require("cors");
const path = require("path");

const adminRoutes = require("./routes/adminRoutes");
const tenantMiddleware = require("./middleware/tenantMiddleware");
const tenantRoutes = require("./routes/tenantRoutes");
const employeeRoutes = require("./routes/employeeRoutes");
const superAdminRoutes = require("./routes/superAdminRoutes");
const taskRoutes = require("./routes/taskRoutes");

const app = express();

// CORS Configuration
app.use(cors({
    origin: [
        /^http:\/\/localhost:5173$/,
        /^http:\/\/([a-z0-9-]+\.)?localhost(:\d+)?$/,
        /^https?:\/\/([a-z0-9-]+\.)?tenant\.com(:\d+)?$/
    ]
}));

// JSON Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve Uploaded Profile Images
app.use(
    "/uploads",
    express.static(path.join(__dirname, "uploads"))
);

// Home route
app.get("/", (req, res) => {
    res.send("Welcome to TenantOS Backend!");
});

// Tenant creation and validation routes
app.use("/api/tenants", tenantRoutes);

// Super Admin routes
app.use("/api/super-admin", superAdminRoutes);

// Admin routes with tenant validation
app.use(
    "/api/admin",
    tenantMiddleware,
    adminRoutes
);

// Employee routes with tenant validation
app.use(
    "/api/employees",
    tenantMiddleware,
    employeeRoutes
);

// Task routes with tenant validation
app.use(
    "/api/tasks",
    tenantMiddleware,
    taskRoutes
);

// Handle unknown routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found"
    });
});

module.exports = app;
