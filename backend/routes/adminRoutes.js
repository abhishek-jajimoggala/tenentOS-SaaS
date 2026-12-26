
const express = require("express");
const router = express.Router();

// =====================================
// Admin Controller Functions
// =====================================

const {
    createAdmin,
    adminLogin,
    getAdminDashboard,
    getAdminProfile,
    updateAdminProfile,
    getCompanyProfile,
    updateCompanyProfile,
    uploadCompanyLogo,
    adminForgotPassword,
    verifyAdminForgotPasswordOTP,
    resetAdminPassword,
    checkAdminRegistrationStatus
} = require("../controllers/adminController");

// =====================================
// Employee Controller Functions
// =====================================

const {
    getAllCompanyEmployees,
    getCompanyEmployeeDetails
} = require("../controllers/employeeController");

// =====================================
// Middleware
// =====================================

const adminAuthMiddleware = require("../middleware/adminAuthMiddleware");
const uploadLogo = require("../middleware/logoUploadMiddleware");

// =====================================
// Admin Registration & Authentication
// =====================================

router.post("/create", createAdmin);

router.get(
    "/registration-status",
    checkAdminRegistrationStatus
);

router.post("/login", adminLogin);

// =====================================
// Admin Forgot Password
// =====================================

router.post(
    "/forgot-password",
    adminForgotPassword
);

router.post(
    "/verify-forgot-password-otp",
    verifyAdminForgotPasswordOTP
);

router.post(
    "/reset-password",
    resetAdminPassword
);

// =====================================
// Admin Profile
// =====================================

router.get(
    "/profile",
    adminAuthMiddleware,
    getAdminProfile
);

router.put(
    "/profile",
    adminAuthMiddleware,
    updateAdminProfile
);

// =====================================
// Company Logo Upload
// =====================================

router.put(
    "/profile/company-logo",
    adminAuthMiddleware,
    uploadLogo.single("companyLogo"),
    uploadCompanyLogo
);

// =====================================
// Company Profile
// =====================================

router.get(
    "/company-profile",
    adminAuthMiddleware,
    getCompanyProfile
);

router.put(
    "/company-profile",
    adminAuthMiddleware,
    updateCompanyProfile
);

// =====================================
// Admin Dashboard
// =====================================

router.get(
    "/dashboard",
    adminAuthMiddleware,
    getAdminDashboard
);

// =====================================
// Employee Management
// =====================================

router.get(
    "/employees",
    adminAuthMiddleware,
    getAllCompanyEmployees
);

router.get(
    "/employees/:id",
    adminAuthMiddleware,
    getCompanyEmployeeDetails
);

// =====================================
// Debug
// =====================================

console.log("ADMIN ROUTES LOADED:", __filename);

module.exports = router;
