
const express = require("express");

const {
    createTenant,
    validateTenant,
    getCompanyTheme,
    updateCompanyTheme,
    uploadCompanyLogo
} = require("../controllers/tenantController");

const adminAuthMiddleware = require("../middleware/adminAuthMiddleware");
const tenantMiddleware = require("../middleware/tenantMiddleware");
const superAdminAuthMiddleware = require("../middleware/superAdminAuthMiddleware");
const uploadLogo = require("../middleware/logoUploadMiddleware");

const router = express.Router();

// =====================================
// CREATE TENANT - SUPER ADMIN
// =====================================
router.post(
    "/create",
    superAdminAuthMiddleware,
    createTenant
);

// =====================================
// VALIDATE TENANT
// =====================================
router.post(
    "/validate",
    validateTenant
);

// =====================================
// GET COMPANY THEME
// =====================================
router.get(
    "/theme/:subdomain",
    getCompanyTheme
);

// =====================================
// UPDATE COMPANY THEME - ADMIN
// =====================================
router.put(
    "/theme",
    tenantMiddleware,
    adminAuthMiddleware,
    updateCompanyTheme
);

// =====================================
// TEST TENANT API ROUTE
// =====================================
router.get("/test-route", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Tenant API route is working"
    });
});

// =====================================
// UPLOAD COMPANY LOGO - ADMIN
// =====================================
router.put(
    "/branding/logo",

    // Check route reached
    (req, res, next) => {
        console.log("Logo upload route reached");
        next();
    },

    // Validate tenant
    tenantMiddleware,

    // Check tenant middleware passed
    (req, res, next) => {
        console.log("Tenant middleware passed");
        next();
    },

    // Admin authentication
    adminAuthMiddleware,

    // Check admin authentication passed
    (req, res, next) => {
        console.log("Admin authentication passed");
        next();
    },

    // Upload image
    uploadLogo.single("logo"),

    // Save logo path in MongoDB
    uploadCompanyLogo
);

// =====================================
// EXPORT ROUTER
// =====================================
module.exports = router;
