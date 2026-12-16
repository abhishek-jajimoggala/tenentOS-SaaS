
const express = require("express");

const {
    sendInvitation,
    validateInvitation
} = require("../controllers/invitationController");

const adminAuthMiddleware = require("../middleware/adminAuthMiddleware");

const router = express.Router();

// Send Employee Invitation
router.post("/send", adminAuthMiddleware, sendInvitation);

// Validate Employee Invitation
router.get("/validate/:token", validateInvitation);

module.exports = router;
