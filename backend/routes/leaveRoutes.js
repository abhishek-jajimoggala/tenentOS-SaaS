
const express = require("express");
const router = express.Router();

const {
    createLeaveRequest,
    getMyLeaves,
    getAllLeaves,
    reviewLeaveRequest
} = require("../controllers/leaveController");

const employeeAuthMiddleware = require("../middleware/employeeAuthMiddleware");
const adminAuthMiddleware = require("../middleware/adminAuthMiddleware");

// Employee routes
router.post("/apply", employeeAuthMiddleware, createLeaveRequest);
router.get("/my-leaves", employeeAuthMiddleware, getMyLeaves);

// Admin routes
router.get("/all", adminAuthMiddleware, getAllLeaves);
router.patch("/:leaveId/review", adminAuthMiddleware, reviewLeaveRequest);

module.exports = router;
