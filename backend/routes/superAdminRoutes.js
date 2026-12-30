
const express = require("express");
const router = express.Router();

const {
    superAdminLogin,
    superAdminDashboard,
    getAllAdmins,
    getAllCompanies,
    getAdminById,
    updateAdmin,
    getAdminEmployees,
    getAllEmployees,
    getAllLeaveRequests,
    getAllTasks,
    getSuperAdminReports,
    updateSuperAdminProfile,
changeSuperAdminPassword,
getPlatformSettings,
updatePlatformSettings,
getSecuritySettings,
updateSecuritySettings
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

// Global Companies - All Tenants
router.get(
    "/companies",
    superAdminAuthMiddleware,
    getAllCompanies
);

// Get Admin Details
router.get(
    "/admins/:adminId",
    superAdminAuthMiddleware,
    getAdminById
);

// Update Admin Details
router.put(
    "/admins/:adminId",
    superAdminAuthMiddleware,
    updateAdmin
);

// Get Employees of an Admin's Company
router.get(
    "/admins/:adminId/employees",
    superAdminAuthMiddleware,
    getAdminEmployees
);
router.get("/employees", superAdminAuthMiddleware, getAllEmployees);

router.get(
    "/leave-requests",
    superAdminAuthMiddleware,
    getAllLeaveRequests
);
router.get(
    "/tasks",
    superAdminAuthMiddleware,
    getAllTasks
);
// Super Admin Reports
router.get(
    "/reports",
    superAdminAuthMiddleware,
    getSuperAdminReports
);
// Super Admin Profile Settings
router.put(
    "/profile",
    superAdminAuthMiddleware,
    updateSuperAdminProfile
);

// Super Admin Change Password
router.put(
    "/change-password",
    superAdminAuthMiddleware,
    changeSuperAdminPassword
);
// Get Platform Settings
router.get(
    "/platform-settings",
    superAdminAuthMiddleware,
    getPlatformSettings
);

// Update Platform Settings
router.put(
    "/platform-settings",
    superAdminAuthMiddleware,
    updatePlatformSettings
);
// Get Security Settings
router.get(
    "/security-settings",
    superAdminAuthMiddleware,
    getSecuritySettings
);

// Update Security Settings
router.put(
    "/security-settings",
    superAdminAuthMiddleware,
    updateSecuritySettings
);
module.exports = router;
