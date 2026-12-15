
const express = require("express");

const {
    createAdmin,
    adminLogin
} = require("../controllers/adminController");

const adminAuthMiddleware = require("../middleware/adminAuthMiddleware");

const router = express.Router();

// Admin creation
router.post("/create", createAdmin);

// Admin login
router.post("/login", adminLogin);

// Protected Admin route
router.get("/profile", adminAuthMiddleware, (req, res) => {
    return res.status(200).json({
        success: true,
        message: "Admin authenticated successfully",
        admin: {
            adminId: req.admin.adminId,
            tenantId: req.admin.tenantId,
            role: req.admin.role
        }
    });
});

module.exports = router;
