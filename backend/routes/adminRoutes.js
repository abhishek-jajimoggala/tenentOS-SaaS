
const express = require("express");

const {
    createAdmin,
    adminLogin,
    getAdminDashboard,
    adminForgotPassword,
    verifyAdminForgotPasswordOTP,
    resetAdminPassword
} = require("../controllers/adminController");

const adminAuthMiddleware = require("../middleware/adminAuthMiddleware");

const router = express.Router();

// Admin Registration
router.post("/create", createAdmin);

// Admin Login
router.post("/login", adminLogin);

// Admin Forgot Password - Generate OTP
router.post("/forgot-password", adminForgotPassword);

// Verify Admin Forgot Password OTP
router.post("/verify-forgot-password-otp", verifyAdminForgotPasswordOTP);

// Reset Admin Password
router.post("/reset-password", resetAdminPassword);

// Admin Profile
router.get("/profile", adminAuthMiddleware, (req, res) => {
    return res.status(200).json({
        success: true,
        message: "Admin authenticated successfully",
        admin: {
            adminId: req.admin.adminId,
            tenantId: req.admin.tenantId,
            role: req.admin.role
        }
    });
});

// Admin Dashboard
router.get("/dashboard", adminAuthMiddleware, getAdminDashboard);

module.exports = router;
