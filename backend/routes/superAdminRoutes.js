
const express = require("express");

const router = express.Router();

const {
    superAdminLogin,
    superAdminDashboard
} = require("../controllers/superAdminController");

const superAdminAuthMiddleware = require("../middleware/superAdminAuthMiddleware");

// Super Admin Login
router.post("/login", superAdminLogin);

// Protected Dashboard
router.get(
    "/dashboard",
    superAdminAuthMiddleware,
    superAdminDashboard
);

module.exports = router;
