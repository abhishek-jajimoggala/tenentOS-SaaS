
const employeeProfileMiddleware = (req, res, next) => {

    // Check employee profile completion
    if (!req.employeeRecord.isProfileComplete) {
        return res.status(403).json({
            success: false,
            message: "Please complete your employee profile first",
            nextStep: "complete-profile"
        });
    }

    next();
};

module.exports = employeeProfileMiddleware;
