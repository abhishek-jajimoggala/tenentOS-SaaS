
const express = require("express");

const {
    registerEmployee,
    generateOTP,
    verifyOTP,
    employeeLogin,
    completeEmployeeProfile,
    forgotPassword,
    verifyForgotPasswordOTP,
    resetPassword,
    getEmployeeTasks
} = require("../controllers/employeeController");

const employeeAuthMiddleware = require("../middleware/employeeAuthMiddleware");
const employeeProfileMiddleware = require("../middleware/employeeProfileMiddleware");

// Create router
const router = express.Router();

// Employee Registration
router.post("/register", registerEmployee);

// OTP Verification
router.post("/generate-otp", generateOTP);
router.post("/verify-otp", verifyOTP);

// Employee Login
router.post("/login", employeeLogin);

// Forgot Password
router.post("/forgot-password", forgotPassword);
router.post("/verify-forgot-password-otp", verifyForgotPasswordOTP);
router.post("/reset-password", resetPassword);

// Complete Employee Profile
router.put(
    "/complete-profile",
    employeeAuthMiddleware,
    completeEmployeeProfile
);

// Get Employee Assigned Tasks
router.get(
    "/my-tasks",
    employeeAuthMiddleware,
    getEmployeeTasks
);

// Employee Dashboard Test
router.get(
    "/dashboard-test",
    employeeAuthMiddleware,
    employeeProfileMiddleware,
    (req, res) => {
        res.status(200).json({
            success: true,
            message: "Employee dashboard access granted",
            employeeId: req.employeeRecord.employeeId,
            isProfileComplete: req.employeeRecord.isProfileComplete
        });
    }
);

// Export router
module.exports = router;
