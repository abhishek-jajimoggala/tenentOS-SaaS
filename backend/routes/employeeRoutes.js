
const express = require("express");

const {
    registerEmployee,
    generateOTP,
    verifyOTP,
    employeeLogin,
    completeEmployeeProfile
} = require("../controllers/employeeController");

const employeeAuthMiddleware = require("../middleware/employeeAuthMiddleware");
const employeeProfileMiddleware = require("../middleware/employeeProfileMiddleware");
const router = express.Router();

router.post("/register", registerEmployee);

router.post("/generate-otp", generateOTP);

router.post("/verify-otp", verifyOTP);

router.post("/login", employeeLogin);

router.put(
    "/complete-profile",
    employeeAuthMiddleware,
    completeEmployeeProfile
);
// Temporary Dashboard Access Test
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
