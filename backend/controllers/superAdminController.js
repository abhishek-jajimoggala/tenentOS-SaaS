
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const SuperAdmin = require("../models/superAdminModel");

// =====================================
// 1. Super Admin Login
// =====================================

const superAdminLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        if (!process.env.JWT_SECRET) {
            return res.status(500).json({
                success: false,
                message: "JWT secret is not configured"
            });
        }

        const superAdmin = await SuperAdmin.findOne({
            email: email.toLowerCase().trim()
        }).select("+password");

        if (!superAdmin) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            superAdmin.password
        );

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            {
                superAdminId: superAdmin._id,
                role: "SuperAdmin"
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        return res.status(200).json({
            success: true,
            message: "Super Admin login successful",
            token,
            superAdmin: {
                id: superAdmin._id,
                fullName: superAdmin.fullName,
                email: superAdmin.email,
                role: superAdmin.role
            }
        });

    } catch (error) {
        console.error("Super Admin Login Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// =====================================
// 2. Super Admin Dashboard
// =====================================

const superAdminDashboard = async (req, res) => {
    try {
        const superAdmin = await SuperAdmin.findById(
            req.superAdmin.superAdminId
        );

        if (!superAdmin) {
            return res.status(404).json({
                success: false,
                message: "Super Admin not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Super Admin Dashboard access granted",
            superAdmin: {
                id: superAdmin._id,
                fullName: superAdmin.fullName,
                email: superAdmin.email,
                role: superAdmin.role
            }
        });

    } catch (error) {
        console.error("Super Admin Dashboard Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// =====================================
// Export Functions
// =====================================

module.exports = {
    superAdminLogin,
    superAdminDashboard
};
