
const Admin = require("../models/adminModel");
const Tenant = require("../models/tenantModel");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Create Admin
const createAdmin = async (req, res) => {
    try {
        const { fullName, email, password } = req.body;

        // Check required fields
        if (!fullName || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        // Get tenant ID from middleware
        const tenantId = req.tenantId;

        // Check whether tenant exists
        const tenant = await Tenant.findOne({ tenantId });

        if (!tenant) {
            return res.status(404).json({
                success: false,
                message: "Tenant not found"
            });
        }

        // Check whether admin already exists for this company
        const existingAdmin = await Admin.findOne({ tenantId });

        if (existingAdmin) {
            return res.status(409).json({
                success: false,
                message: "Admin already exists for this company"
            });
        }

        // Check whether email already exists
        const existingEmail = await Admin.findOne({
            email: email.toLowerCase()
        });

        if (existingEmail) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create admin
        const admin = new Admin({
            fullName,
            email: email.toLowerCase(),
            password: hashedPassword,
            tenantId
        });

        await admin.save();

        return res.status(201).json({
            success: true,
            message: "Admin created successfully"
        });

    } catch (error) {
        console.log("Admin Creation Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


// Admin Login
const adminLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check required fields
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        // Find admin using email and tenant ID
        const admin = await Admin.findOne({
            email: email.toLowerCase(),
            tenantId: req.tenantId
        });

        if (!admin) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // Compare entered password with hashed password
        const isPasswordCorrect = await bcrypt.compare(
            password,
            admin.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // Check JWT secret
        console.log(
            "JWT Secret Loaded During Login:",
            Boolean(process.env.JWT_SECRET)
        );

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is not configured");
        }

        // Generate JWT Token
        const token = jwt.sign(
            {
                adminId: admin._id,
                tenantId: admin.tenantId,
                role: admin.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        // Send login response
        return res.status(200).json({
            success: true,
            message: "Admin login successful",
            token: token,
            admin: {
                id: admin._id,
                fullName: admin.fullName,
                email: admin.email,
                tenantId: admin.tenantId
            }
        });

    } catch (error) {
        console.log("Admin Login Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


// Export functions
module.exports = {
    createAdmin,
    adminLogin
};
