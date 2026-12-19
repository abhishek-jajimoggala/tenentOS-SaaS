
const express = require("express");

const {
    createTenant,
    validateTenant
} = require("../controllers/tenantController");

const router = express.Router();

// Create new tenant
router.post("/create", createTenant);

// Validate existing tenant
router.post("/validate", validateTenant);

module.exports = router;
