
const jwt = require("jsonwebtoken");

const adminAuthMiddleware = (req, res, next) => {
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
                message: "Access denied. Token is required"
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

        // Only Admin can access
        if (decoded.role !== "Admin") {
            return res.status(403).json({
                success: false,
                message: "Admin access only"
            });
        }

        // Verify Admin ID
        if (!decoded.adminId) {
            return res.status(401).json({
                success: false,
                message: "Invalid Admin token"
            });
        }

        // Verify tenant context exists
        if (!req.tenantId) {
            return res.status(400).json({
                success: false,
                message: "Tenant context is missing"
            });
        }

        // Verify company / tenant
        if (decoded.tenantId !== req.tenantId) {
            return res.status(403).json({
                success: false,
                message: "Access denied. Company mismatch"
            });
        }

        // Attach authenticated Admin details to request
        req.admin = decoded;

        return next();

    } catch (error) {
        console.log("JWT Verification Error:", error.message);

        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }
};

module.exports = adminAuthMiddleware;
