const express = require("express");
const router = express.Router();

// =====================================
// MIDDLEWARE
// =====================================

const adminAuthMiddleware = require("../middleware/adminAuthMiddleware");
const employeeAuthMiddleware = require("../middleware/employeeAuthMiddleware");
const authorizePermission = require("../middleware/authorizePermission");

// =====================================
// CONTROLLERS
// =====================================

const reportController = require("../controllers/reportController");

const {
    getEmployeeReports
} = require("../controllers/employeeReportController");

const {
    getManagerReports
} = require("../controllers/managerReportController");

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
// MANAGER REPORTS
// GET /api/reports/manager
// =====================================

router.get(
    "/manager",
    employeeAuthMiddleware,
    authorizePermission("view_reports"),
    getManagerReports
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