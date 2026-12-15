
const express = require("express");
const { createTenant } = require("../controllers/tenantController");

const router = express.Router();

// Create new tenant
router.post("/create", createTenant);

module.exports = router;
