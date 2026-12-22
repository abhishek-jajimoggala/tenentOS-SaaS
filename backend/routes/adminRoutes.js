
const express = require("express");
const router = express.Router();

const {
    createAdmin,
    adminLogin,
    getAdminDashboard,
    adminForgotPassword,
    verifyAdminForgotPasswordOTP,
    resetAdminPassword,
    checkAdminRegistrationStatus
} = require("../controllers/adminController");
const {
    getAllCompanyEmployees,
    getCompanyEmployeeDetails
} = require("../controllers/employeeController");

const tenantMiddleware = require("../middleware/tenantMiddleware");
const adminAuthMiddleware = require("../middleware/adminAuthMiddleware");

// Admin Registration
router.post("/create", tenantMiddleware, createAdmin);

// Check Admin Registration Status
router.get(
    "/registration-status",
    tenantMiddleware,
    checkAdminRegistrationStatus
);

// Admin Login
router.post("/login", tenantMiddleware, adminLogin);

// Admin Forgot Password
router.post(
    "/forgot-password",
    tenantMiddleware,
    adminForgotPassword
);

// Verify Forgot Password OTP
router.post(
    "/verify-forgot-password-otp",
    tenantMiddleware,
    verifyAdminForgotPasswordOTP
);

// Reset Admin Password
router.post(
    "/reset-password",
    tenantMiddleware,
    resetAdminPassword
);

// Admin Profile
router.get(
    "/profile",
    tenantMiddleware,
    adminAuthMiddleware,
    (req, res) => {
        return res.status(200).json({
            success: true,
            message: "Admin authenticated successfully",
            admin: {
                adminId: req.admin.adminId,
                tenantId: req.admin.tenantId,
                role: req.admin.role
            }
        });
    }
);

// Admin Dashboard
router.get(
    "/dashboard",
    tenantMiddleware,
    adminAuthMiddleware,
    getAdminDashboard
);
// Get All Company Employees
router.get(
    "/employees",
    tenantMiddleware,
    adminAuthMiddleware,
    getAllCompanyEmployees
);

// Get Single Employee Full Details
router.get(
    "/employees/:id",
    tenantMiddleware,
    adminAuthMiddleware,
    getCompanyEmployeeDetails
);

module.exports = router;
