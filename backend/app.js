
const express = require("express");
const cors = require("cors");
const path = require("path");

const departmentRoutes = require("./routes/departmentRoutes");
const adminRoutes = require("./routes/adminRoutes");
const tenantMiddleware = require("./middleware/tenantMiddleware");
const tenantRoutes = require("./routes/tenantRoutes");
const employeeRoutes = require("./routes/employeeRoutes");
const superAdminRoutes = require("./routes/superAdminRoutes");
const taskRoutes = require("./routes/taskRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const leaveRoutes = require("./routes/leaveRoutes");
const reportRoutes = require("./routes/reportRoutes");

const app = express();

// =====================================
// CORS CONFIGURATION
// =====================================

app.use(cors({
    origin: [
        /^http:\/\/localhost:5173$/,
        /^http:\/\/([a-z0-9-]+\.)?localhost(:\d+)?$/,
        /^https?:\/\/([a-z0-9-]+\.)?tenant\.com(:\d+)?$/
    ],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: [
        "Content-Type",
        "Authorization",
        "x-tenant-subdomain"
    ]
}));

// =====================================
// BODY PARSING MIDDLEWARE
// =====================================

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// =====================================
// STATIC FILES
// =====================================

app.use(
    "/uploads",
    express.static(path.join(__dirname, "uploads"))
);

// =====================================
// DEPARTMENT ROUTES
// =====================================

app.use(
    "/api/departments",
    tenantMiddleware,
    departmentRoutes
);

// =====================================
// HOME ROUTE
// =====================================

app.get("/", (req, res) => {
    res.status(200).send("Welcome to TenantOS Backend!");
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
// Tenant middleware required for company context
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
// LEAVE ROUTES
// =====================================

app.use(
    "/api/leaves",
    tenantMiddleware,
    leaveRoutes
);

// =====================================
// NOTIFICATION ROUTES
// =====================================

app.use(
    "/api/notifications",
    notificationRoutes
);

// =====================================
// REPORT ROUTES
// =====================================

app.use(
    "/api/reports",
    tenantMiddleware,
    reportRoutes
);

// =====================================
// UNKNOWN ROUTE HANDLER
// =====================================

app.use((req, res) => {
    console.log(
        "API Route Not Found:",
        req.method,
        req.originalUrl
    );

    res.status(404).json({
        success: false,
        message: "API route not found",
        method: req.method,
        requestedUrl: req.originalUrl
    });
});

module.exports = app;
