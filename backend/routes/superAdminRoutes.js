
const express = require("express");
const router = express.Router();

const {
    superAdminLogin,
    superAdminDashboard,
    getAllAdmins
} = require("../controllers/superAdminController");

const {
    createTenant
} = require("../controllers/tenantController");

const superAdminAuthMiddleware = require("../middleware/superAdminAuthMiddleware");

// Super Admin Login
router.post("/login", superAdminLogin);

// Super Admin Dashboard
router.get(
    "/dashboard",
    superAdminAuthMiddleware,
    superAdminDashboard
);

// Global Admins - All Companies
router.get(
    "/admins",
    superAdminAuthMiddleware,
    getAllAdmins
);

// Create Company - Super Admin Only
router.post(
    "/companies/create",
    superAdminAuthMiddleware,
    createTenant
);

module.exports = router;
