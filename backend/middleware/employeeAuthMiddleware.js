
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const authorizePermission = require("../middleware/authorizePermission");
const employeeAuthMiddleware = async (req, res, next) => {
    try {
        // Check JWT configuration
        if (!process.env.JWT_SECRET) {
            return res.status(500).json({
                success: false,
                message: "JWT configuration error"
            });
        }

        // Get Authorization header
        const authHeader = req.headers.authorization;

        if (!authHeader) {
            return res.status(401).json({
                success: false,
                message: "Access denied. Employee token is required"
            });
        }

        // Strict Bearer token validation
        const parts = authHeader.split(" ");

        if (
            parts.length !== 2 ||
            parts[0] !== "Bearer" ||
            !parts[1]
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid authorization header"
            });
        }

        const token = parts[1];

        // Verify JWT token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Verify Employee user type
        if (decoded.userType !== "employee") {
            return res.status(403).json({
                success: false,
                message: "Employee account required"
            });
        }

        // Verify Employee MongoDB ID
        if (
            !decoded.employeeMongoId ||
            !mongoose.Types.ObjectId.isValid(decoded.employeeMongoId)
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid employee token"
            });
        }

        // Verify tenant context
        if (!req.tenantId || !req.tenantModels) {
            return res.status(400).json({
                success: false,
                message: "Tenant context is missing"
            });
        }

        // Verify company / tenant
        if (decoded.tenantId !== req.tenantId) {
            return res.status(403).json({
                success: false,
                message: "Company mismatch"
            });
        }

        // Get tenant-specific Employee model
        const Employee = req.tenantModels.Employee;

        // Find active employee in the correct company database
        const employee = await Employee.findOne({
            _id: decoded.employeeMongoId,
            tenantId: req.tenantId,
            status: "active"
        });

        if (!employee) {
            return res.status(401).json({
                success: false,
                message: "Employee account is inactive or not found"
            });
        }

        // Attach authenticated employee details
        req.employee = decoded;
        req.employeeRecord = employee;

        return next();

    } catch (error) {
        console.error(
            "Employee Authentication Error:",
            error.message
        );

        return res.status(401).json({
            success: false,
            message: "Invalid or expired employee token"
        });
    }
};

module.exports = employeeAuthMiddleware;
