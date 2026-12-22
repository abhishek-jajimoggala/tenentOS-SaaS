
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

// =====================================
// CORS CONFIGURATION
// =====================================
app.use(cors({
    origin: [
        /^http:\/\/localhost:5173$/,
        /^http:\/\/([a-z0-9-]+\.)?localhost(:\d+)?$/,
        /^https?:\/\/([a-z0-9-]+\.)?tenant\.com(:\d+)?$/
    ]
}));

// =====================================
// JSON MIDDLEWARE
// =====================================
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// =====================================
// SERVE UPLOADED IMAGES & COMPANY LOGOS
// =====================================
app.use(
    "/uploads",
    express.static(path.join(__dirname, "uploads"))
);

// =====================================
// HOME ROUTE
// =====================================
app.get("/", (req, res) => {
    res.send("Welcome to TenantOS Backend!");
});

// =====================================
// TENANT ROUTES
// =====================================
app.use("/api/tenants", tenantRoutes);

// =====================================
// SUPER ADMIN ROUTES
// =====================================
app.use("/api/super-admin", superAdminRoutes);

// =====================================
// ADMIN ROUTES
// =====================================
app.use(
    "/api/admin",
    tenantMiddleware,
    adminRoutes
);

// =====================================
// EMPLOYEE ROUTES
// =====================================
app.use(
    "/api/employees",
    tenantMiddleware,
    employeeRoutes
);

// =====================================
// TASK ROUTES
// =====================================
app.use(
    "/api/tasks",
    tenantMiddleware,
    taskRoutes
);

// =====================================
// HANDLE UNKNOWN ROUTES
// =====================================
app.use((req, res) => {
    console.log("API Route Not Found:", req.method, req.originalUrl);

    res.status(404).json({
        success: false,
        message: "API route not found",
        method: req.method,
        requestedUrl: req.originalUrl
    });
});

module.exports = app;
