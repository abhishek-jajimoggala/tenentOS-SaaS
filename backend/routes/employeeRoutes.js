
const express = require("express");

const {
    registerEmployee,
    generateOTP,
    verifyOTP,
    employeeLogin,
    completeEmployeeProfile,
    getEmployeeProfile,
    updateEmployeeProfile,
    uploadEmployeeProfileImage,
    forgotPassword,
    verifyForgotPasswordOTP,
    resetPassword,
    getEmployeeTasks,

    // Employee Notification Preferences
    getNotificationPreferences,
    updateNotificationPreferences,

    // Admin Employee Management
    getAllCompanyEmployees,
    getCompanyEmployeeDetails,
    adminCreateEmployee,
    updateCompanyEmployee,
    updateCompanyEmployeeStatus
} = require("../controllers/employeeController");

const employeeAuthMiddleware = require("../middleware/employeeAuthMiddleware");
const employeeProfileMiddleware = require("../middleware/employeeProfileMiddleware");
const adminAuthMiddleware = require("../middleware/adminAuthMiddleware");
const tenantMiddleware = require("../middleware/tenantMiddleware");
const uploadProfileImage = require("../middleware/profileImageUpload");
const authorizePermission = require("../middleware/authorizePermission");

const router = express.Router();

// =====================================
// Employee Registration
// =====================================

router.post(
    "/register",
    tenantMiddleware,
    registerEmployee
);

// =====================================
// Registration OTP
// =====================================

router.post(
    "/generate-otp",
    tenantMiddleware,
    generateOTP
);

router.post(
    "/verify-otp",
    tenantMiddleware,
    verifyOTP
);

// =====================================
// Employee Login
// =====================================

router.post(
    "/login",
    tenantMiddleware,
    employeeLogin
);

// =====================================
// Forgot Password
// =====================================

router.post(
    "/forgot-password",
    tenantMiddleware,
    forgotPassword
);

router.post(
    "/verify-forgot-password-otp",
    tenantMiddleware,
    verifyForgotPasswordOTP
);

router.post(
    "/reset-password",
    tenantMiddleware,
    resetPassword
);

// =====================================
// Complete Employee Profile
// =====================================

router.put(
    "/complete-profile",
    tenantMiddleware,
    employeeAuthMiddleware,
    completeEmployeeProfile
);

// =====================================
// Get Employee Profile
// =====================================

router.get(
    "/my-profile",
    tenantMiddleware,
    employeeAuthMiddleware,
    getEmployeeProfile
);

// =====================================
// Update Employee Profile
// =====================================

router.put(
    "/update-profile",
    tenantMiddleware,
    employeeAuthMiddleware,
    updateEmployeeProfile
);

// =====================================
// Upload Employee Profile Image
// =====================================

router.post(
    "/upload-profile-image",
    tenantMiddleware,
    employeeAuthMiddleware,
    uploadProfileImage.single("profileImage"),
    uploadEmployeeProfileImage
);

// =====================================
// Get Employee Assigned Tasks
// =====================================

router.get(
    "/my-tasks",
    tenantMiddleware,
    employeeAuthMiddleware,
    authorizePermission("view_tasks"),
    getEmployeeTasks
);

// =====================================
// Employee Notification Preferences
// =====================================

router.get(
    "/notification-preferences",
    tenantMiddleware,
    employeeAuthMiddleware,
    getNotificationPreferences
);

router.put(
    "/notification-preferences",
    tenantMiddleware,
    employeeAuthMiddleware,
    updateNotificationPreferences
);

// =====================================
// Employee Dashboard
// =====================================

router.get(
    "/dashboard-test",
    tenantMiddleware,
    employeeAuthMiddleware,
    employeeProfileMiddleware,
    async (req, res) => {
        try {
            console.log("UPDATED EMPLOYEE DASHBOARD ROUTE HIT");

            const { Role } = req.tenantModels;

            // Get logged-in employee
            const employee = req.employeeRecord;

            if (!employee) {
                return res.status(404).json({
                    success: false,
                    message: "Employee record not found"
                });
            }

            // Debug employee record
            console.log(
                "DASHBOARD EMPLOYEE RECORD:",
                employee.toObject
                    ? employee.toObject()
                    : employee
            );

            // Find employee role
            const role = await Role.findOne({
                tenantId: req.tenantId,
                roleName: employee.role
            });

            if (!role) {
                return res.status(403).json({
                    success: false,
                    message: "Employee role not found"
                });
            }

            // Employee details
            const employeeDetails = {
                employeeId: employee.employeeId || "",
                fullName: employee.fullName || "",
                username: employee.username || "",
                email: employee.email || "",
                tenantId: employee.tenantId || req.tenantId,
                role: employee.role || "",
                department: employee.department || "",
                designation: employee.designation || "",
                joiningDate: employee.joiningDate || null,
                phoneNumber: employee.phoneNumber || "",
                isProfileComplete:
                    employee.isProfileComplete ?? false,
                status: employee.status || ""
            };

            return res.status(200).json({
                success: true,
                message: "Employee dashboard access granted",

                employee: employeeDetails,

                // Existing fields retained for compatibility
                employeeId: employee.employeeId,
                isProfileComplete: employee.isProfileComplete,
                role: employee.role,
                permissions: role.permissions || []
            });

        } catch (error) {
            console.error(
                "Employee Dashboard Error:",
                error
            );

            return res.status(500).json({
                success: false,
                message: "Failed to load employee dashboard",
                error: error.message
            });
        }
    }
);

// =====================================
// Admin - Employee Management
// =====================================

// Get All Company Employees

router.get(
    "/admin/employees",
    tenantMiddleware,
    adminAuthMiddleware,
    authorizePermission("view_employees"),
    getAllCompanyEmployees
);

// Get Single Employee Details

router.get(
    "/admin/employees/:id",
    tenantMiddleware,
    adminAuthMiddleware,
    authorizePermission("view_employees"),
    getCompanyEmployeeDetails
);

// Admin Add Employee

router.post(
    "/admin/employees",
    tenantMiddleware,
    adminAuthMiddleware,
    authorizePermission("add_employees"),
    adminCreateEmployee
);

// Admin Edit Employee

router.put(
    "/admin/employees/:id",
    tenantMiddleware,
    adminAuthMiddleware,
    authorizePermission("edit_employees"),
    updateCompanyEmployee
);

// Admin Activate / Deactivate Employee

router.patch(
    "/admin/employees/:id/status",
    tenantMiddleware,
    adminAuthMiddleware,
    authorizePermission("edit_employees"),
    updateCompanyEmployeeStatus
);

module.exports = router;
