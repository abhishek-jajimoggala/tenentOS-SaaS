
const express = require("express");

const {
    registerEmployee,
    generateOTP,
    verifyOTP,
    employeeLogin,
    completeEmployeeProfile,
    forgotPassword,
    verifyForgotPasswordOTP,
    resetPassword
} = require("../controllers/employeeController");

const employeeAuthMiddleware = require("../middleware/employeeAuthMiddleware");
const employeeProfileMiddleware = require("../middleware/employeeProfileMiddleware");

const router = express.Router();


// =====================================
// Employee Registration
// =====================================

router.post("/register", registerEmployee);


// =====================================
// Registration OTP
// =====================================

router.post("/generate-otp", generateOTP);

router.post("/verify-otp", verifyOTP);


// =====================================
// Employee Login
// =====================================

router.post("/login", employeeLogin);


// =====================================
// Forgot Password
// =====================================

router.post("/forgot-password", forgotPassword);

router.post("/verify-forgot-password-otp", verifyForgotPasswordOTP);

router.post("/reset-password", resetPassword);


// =====================================
// Employee Profile
// =====================================

router.put(
    "/complete-profile",
    employeeAuthMiddleware,
    completeEmployeeProfile
);


// =====================================
// Employee Dashboard Test
// =====================================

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


module.exports = router;
