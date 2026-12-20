
const jwt = require("jsonwebtoken");

const adminAuthMiddleware = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Access denied. Token is required"
            });
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        if (decoded.tenantId !== req.tenantId) {
            return res.status(403).json({
                success: false,
                message: "Access denied. Company mismatch"
            });
        }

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
