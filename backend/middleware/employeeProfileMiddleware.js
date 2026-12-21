
const employeeProfileMiddleware = (req, res, next) => {
    try {
        // Check whether employee record exists
        if (!req.employeeRecord) {
            return res.status(401).json({
                success: false,
                message: "Employee authentication required"
            });
        }

        // Check employee profile completion
        if (!req.employeeRecord.isProfileComplete) {
            return res.status(403).json({
                success: false,
                message: "Please complete your employee profile first",
                nextStep: "complete-profile"
            });
        }

        return next();

    } catch (error) {
        console.error("Employee Profile Middleware Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Profile validation failed"
        });
    }
};

module.exports = employeeProfileMiddleware;
