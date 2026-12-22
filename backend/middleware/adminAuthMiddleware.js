
const jwt = require("jsonwebtoken");

const adminAuthMiddleware = (req, res, next) => {
    try {
        // Get token from Authorization header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Authentication token missing"
            });
        }

        const token = authHeader.split(" ")[1];

        // Verify JWT
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Check Admin ID
        if (!decoded.adminId) {
            return res.status(403).json({
                success: false,
                message: "Invalid Admin token"
            });
        }

        // Check Admin role
        if (decoded.role !== "Admin") {
            return res.status(403).json({
                success: false,
                message: "Admin access only"
            });
        }

        // Check tenant context
        if (!req.tenantId) {
            return res.status(400).json({
                success: false,
                message: "Tenant context missing"
            });
        }

        // Prevent cross-company access
        if (decoded.tenantId !== req.tenantId) {
            return res.status(403).json({
                success: false,
                message: "Access denied. Company mismatch"
            });
        }

        // Attach Admin details to request
        req.admin = decoded;

        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }
};

module.exports = adminAuthMiddleware;
