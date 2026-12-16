
const express = require("express");

const {
    registerEmployee,
    generateOTP,
    verifyOTP
} = require("../controllers/employeeController");

const router = express.Router();

// Employee Registration
router.post("/register", registerEmployee);

// Generate Employee OTP
router.post("/generate-otp", generateOTP);

// Verify Employee OTP
router.post("/verify-otp", verifyOTP);

module.exports = router;