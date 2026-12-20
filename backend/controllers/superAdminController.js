
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const SuperAdmin = require("../models/superAdminModel");

const superAdminLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check required fields
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        // Find Super Admin
        const superAdmin = await SuperAdmin.findOne({
            email: email.toLowerCase().trim()
        }).select("+password");

        if (!superAdmin) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // Compare password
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

        // Generate JWT token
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
                fullName: superAdmin.fullName,
                email: superAdmin.email,
                role: superAdmin.role
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
const superAdminDashboard = async (req, res) => {
    try {
        return res.status(200).json({
            success: true,
            message: "Super Admin Dashboard access granted",
            superAdmin: {
                id: req.superAdmin.superAdminId,
                role: req.superAdmin.role
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = { superAdminLogin,superAdminDashboard };
