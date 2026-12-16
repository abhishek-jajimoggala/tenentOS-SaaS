
const jwt = require("jsonwebtoken");

const adminAuthMiddleware = (req, res, next) => {
    try {
        // Get token from request headers
        const authHeader = req.headers.authorization;

        // Diagnostic logs
        console.log("JWT Secret Loaded:", Boolean(process.env.JWT_SECRET));
        console.log("Authorization Header Exists:", Boolean(authHeader));

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Access denied. Token is required"
            });
        }

        // Extract token
        const token = authHeader.split(" ")[1];

        console.log("Token Received:", Boolean(token));

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Check tenant match
        if (decoded.tenantId !== req.tenantId) {
            return res.status(403).json({
                success: false,
                message: "Access denied. Company mismatch"
            });
        }

        // Attach admin details to request
        req.admin = decoded;

        next();

    } catch (error) {
        console.log("JWT Verification Error:", error.message);

        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }
};

module.exports = adminAuthMiddleware;
