
const jwt = require("jsonwebtoken");

const adminAuthMiddleware = (req, res, next) => {
    try {
        // Get token from request headers
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Access denied. Token is required"
            });
        }

        // Extract token
        const token = authHeader.split(" ")[1];

        // Verify token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Check whether token belongs to current company
        if (decoded.tenantId !== req.tenantId) {
            return res.status(403).json({
                success: false,
                message: "Access denied. Company mismatch"
            });
        }

        // Store authenticated admin details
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
