
const express = require("express");
const router = express.Router();

// =====================================
// MIDDLEWARE
// =====================================

const tenantMiddleware = require("../middleware/tenantMiddleware");
const employeeAuthMiddleware = require("../middleware/employeeAuthMiddleware");
const adminAuthMiddleware = require("../middleware/adminAuthMiddleware");

// =====================================
// CONTROLLER
// =====================================

const notificationController = require("../controllers/notificationController");

console.log(
    "Notification Controller Exports:",
    Object.keys(notificationController || {})
);

const {
    getMyNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
} = notificationController;

// =====================================
// VALIDATE IMPORTED FUNCTIONS
// =====================================

const handlers = {
    tenantMiddleware,
    employeeAuthMiddleware,
    adminAuthMiddleware,
    getMyNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
};

Object.entries(handlers).forEach(([name, handler]) => {
    if (typeof handler !== "function") {
        throw new Error(
            `Notification Routes Error: ${name} is not a function. Check its export/import.`
        );
    }
});

console.log("Notification Route Handlers Loaded Successfully");

// =====================================
// EMPLOYEE NOTIFICATION ROUTES
// =====================================

// Get employee notifications
router.get(
    "/my",
    tenantMiddleware,
    employeeAuthMiddleware,
    getMyNotifications
);

// Get employee unread notification count
router.get(
    "/unread-count",
    tenantMiddleware,
    employeeAuthMiddleware,
    getUnreadCount
);

// Mark all employee notifications as read
router.put(
    "/read-all",
    tenantMiddleware,
    employeeAuthMiddleware,
    markAllAsRead
);

// Mark single employee notification as read
router.put(
    "/:id/read",
    tenantMiddleware,
    employeeAuthMiddleware,
    markAsRead
);

// =====================================
// ADMIN NOTIFICATION ROUTES
// =====================================

// Get admin notifications
router.get(
    "/admin/my",
    tenantMiddleware,
    adminAuthMiddleware,
    getMyNotifications
);

// Get admin unread notification count
router.get(
    "/admin/unread-count",
    tenantMiddleware,
    adminAuthMiddleware,
    getUnreadCount
);

// Mark all admin notifications as read
router.put(
    "/admin/read-all",
    tenantMiddleware,
    adminAuthMiddleware,
    markAllAsRead
);

// Mark single admin notification as read
router.put(
    "/admin/:id/read",
    tenantMiddleware,
    adminAuthMiddleware,
    markAsRead
);

// =====================================
// EXPORT ROUTER
// =====================================

module.exports = router;
