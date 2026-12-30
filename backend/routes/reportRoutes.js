
const express = require("express");
const router = express.Router();

// =====================================
// MIDDLEWARE
// =====================================

const adminAuthMiddleware = require("../middleware/adminAuthMiddleware");
const employeeAuthMiddleware = require("../middleware/employeeAuthMiddleware");

// =====================================
// CONTROLLERS
// =====================================

const reportController = require("../controllers/reportController");

const {
    getEmployeeReports
} = require("../controllers/employeeReportController");

// =====================================
// ADMIN REPORTS
// GET /api/reports/admin
// =====================================

router.get(
    "/admin",
    adminAuthMiddleware,
    reportController.getAdminReports
);

// =====================================
// EMPLOYEE REPORTS
// GET /api/reports/employee
// =====================================

router.get(
    "/employee",
    employeeAuthMiddleware,
    getEmployeeReports
);

// =====================================
// EXPORT
// =====================================

module.exports = router;
