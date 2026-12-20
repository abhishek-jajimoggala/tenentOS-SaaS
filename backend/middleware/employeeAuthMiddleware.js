
const jwt = require("jsonwebtoken");
const Employee = require("../models/employeeModel");

const employeeAuthMiddleware = async (req, res, next) => {
    try {
        // Get token from request headers
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Access denied. Employee token is required"
            });
        }

        // Extract token
        const token = authHeader.split(" ")[1];

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Check user type
        if (decoded.userType !== "employee") {
            return res.status(403).json({
                success: false,
                message: "Employee account required"
            });
        }

        // Check tenant match
        if (decoded.tenantId !== req.tenantId) {
            return res.status(403).json({
                success: false,
                message: "Company mismatch"
            });
        }

        // Find current active employee in database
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

        next();

    } catch (error) {
        console.log("Employee Authentication Error:", error.message);

        return res.status(401).json({
            success: false,
            message: "Invalid or expired employee token"
        });
    }
};

module.exports = employeeAuthMiddleware;
