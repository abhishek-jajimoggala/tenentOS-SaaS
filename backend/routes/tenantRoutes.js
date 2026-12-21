const express = require("express");

const {
    createTenant,
    validateTenant,
    getCompanyTheme,
    updateCompanyTheme
} = require("../controllers/tenantController");

const adminAuthMiddleware = require("../middleware/adminAuthMiddleware");
const tenantMiddleware = require("../middleware/tenantMiddleware");
const superAdminAuthMiddleware = require("../middleware/superAdminAuthMiddleware");

const router = express.Router();

// Create new tenant (Super Admin only)
router.post(
    "/create",
    superAdminAuthMiddleware,
    createTenant
);

// Validate existing tenant
router.post("/validate", validateTenant);

// Get company theme
router.get("/theme/:subdomain", getCompanyTheme);

// Update company theme (Authenticated Admin only)
router.put(
    "/theme",
    tenantMiddleware,
    adminAuthMiddleware,
    updateCompanyTheme
);

module.exports = router;
